import {
  APPROVED_ICON_PATH,
  IDENTITY_DOCUMENTS,
  IDENTITY_LABELS,
  TRAIL_ICON_PATHS,
  cx,
  getErrorText,
  getFinanceBoxClassName,
  getIdentitySteps,
  isIdentityStepDone,
  type FinanceBoxOptions,
  type IdentityDocument,
  type IdentityFiles,
  type IdentityLabels,
  type IdentityResult,
  type IdentityStatus,
} from "@nexa-ui/core";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Alert } from "../alert/alert";
import { Button } from "../button/button";
import { FileUpload } from "../file-upload/file-upload";
import { Radio, RadioGroup } from "../radio/radio";
import { Spinner } from "../spinner/spinner";
import { Step, Stepper, StepperList, StepperPanel } from "../stepper/stepper";
import { PathIcon } from "../utils/icon";
import { DescriptionItem, DescriptionList } from "./description-list";

export interface IdentityCheckProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Which documents people can use. */
  documents?: readonly IdentityDocument[];
  /** Also asks for a photo of the face. */
  selfie?: boolean;
  /** Sends the photos. Return a promise; throw an Error with a text when it didn't work. */
  onSubmit: (result: IdentityResult<File>) => void | Promise<void>;
  /** How the check goes. Without it, it is "checking" after sending. */
  status?: IdentityStatus;
  /** Somebody wants to try again after "rejected". Set `status` back to "open" here. */
  onRetry?: () => void;
  /** Why it was rejected. */
  reason?: ReactNode;
  /** Kinds of files. */
  accept?: string;
  /** In bytes. */
  maxSize?: number;
  labels?: Partial<IdentityLabels>;
  ref?: Ref<HTMLDivElement>;
}
const NO_FILES: IdentityFiles<File> = { front: null, back: null, selfie: null };

/**
 * Asks for photos of a passport or ID card, step by step.
 *
 *   <IdentityCheck selfie status={status} onSubmit={(photos) => api.upload(photos)} />
 */
export function IdentityCheck({
  documents = IDENTITY_DOCUMENTS,
  selfie = false,
  onSubmit,
  status: statusProp,
  onRetry,
  reason,
  accept = "image/*,.pdf",
  maxSize = 10_000_000,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: IdentityCheckProps) {
  const texts = { ...IDENTITY_LABELS, ...labels };
  const steps = getIdentitySteps(selfie);
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [files, setFiles] = useState(NO_FILES);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [sent, setSent] = useState(false);
  const status = statusProp ?? (sent ? "checking" : "open");
  const document = documents.find((one) => one.id === chosen);
  const current = steps[step] ?? "review";
  const ready = isIdentityStepDone(current, document, files);

  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) root.current?.querySelector<HTMLElement>(`[data-step="${current}"]`)?.focus();
    moved.current = true;
  }, [current]);

  const submit = async () => {
    if (!document || busy) return;
    setBusy(true);
    setFailed("");
    try {
      await onSubmit({ document: document.id, ...files });
      setSent(true);
    } catch (error) {
      setFailed(getErrorText(error, texts.failed));
    } finally {
      setBusy(false);
    }
  };
  const retry = () => {
    setFiles(NO_FILES);
    setSent(false);
    setStep(steps.indexOf("upload"));
    onRetry?.();
  };
  const upload = (key: keyof IdentityFiles, label: string) => (
    <FileUpload
      fullWidth
      preview
      label={label}
      accept={accept}
      maxSize={maxSize}
      value={files[key] ? [files[key]] : []}
      onValueChange={([file]) => setFiles((old) => ({ ...old, [key]: file ?? null }))}
    />
  );
  const heading = (name: string, text: string) => (
    <h2 data-step={name} tabIndex={-1} className="nexa-finance-title">
      {text}
    </h2>
  );

  return (
    <div
      role="group"
      aria-label={texts.title}
      {...rest}
      className={cx(getFinanceBoxClassName("identity", { variant, bordered }), className)}
    >
      {status !== "open" ? (
        <div className={`nexa-finance-result nexa-finance-result--${status}`} role="status">
          <span className="nexa-finance-result__icon" aria-hidden="true">
            {status === "checking" ? (
              <Spinner />
            ) : (
              <PathIcon d={status === "approved" ? APPROVED_ICON_PATH : TRAIL_ICON_PATHS.rejected} />
            )}
          </span>
          <h2 className="nexa-finance-title">{texts[`${status}Title`]}</h2>
          <p>{(status === "rejected" && reason) || texts[`${status}Text`]}</p>
          {status === "rejected" && <Button onClick={retry}>{texts.again}</Button>}
          {children}
        </div>
      ) : (
        <div ref={root}>
          <Stepper value={step} size="sm" labelPosition="bottom">
            <StepperList aria-label={texts.title}>
              {steps.map((one) => (
                <Step key={one} label={texts[one]} />
              ))}
            </StepperList>
            <StepperPanel step={0}>
              {heading("document", texts.documentTitle)}
              <RadioGroup aria-label={texts.documentTitle} value={chosen} onValueChange={setChosen}>
                {documents.map((one) => (
                  <Radio key={one.id} value={one.id} description={one.description}>
                    {one.label}
                  </Radio>
                ))}
              </RadioGroup>
            </StepperPanel>
            <StepperPanel step={1}>
              {heading("upload", texts.uploadTitle)}
              <p className="nexa-identity__hint">{texts.uploadHint}</p>
              <div className="nexa-identity__files">
                {upload("front", document?.sides === 2 ? texts.front : (document?.label ?? texts.front))}
                {document?.sides === 2 && upload("back", texts.back)}
              </div>
            </StepperPanel>
            {selfie && (
              <StepperPanel step={2}>
                {heading("selfie", texts.selfieTitle)}
                <p className="nexa-identity__hint">{texts.selfieHint}</p>
                {upload("selfie", texts.selfieField)}
              </StepperPanel>
            )}
            <StepperPanel step={steps.length - 1}>
              {heading("review", texts.reviewTitle)}
              <DescriptionList divided>
                <DescriptionItem label={texts.document}>{document?.label}</DescriptionItem>
                {files.front && <DescriptionItem label={texts.front}>{files.front.name}</DescriptionItem>}
                {files.back && <DescriptionItem label={texts.back}>{files.back.name}</DescriptionItem>}
                {files.selfie && <DescriptionItem label={texts.selfie}>{files.selfie.name}</DescriptionItem>}
              </DescriptionList>
              <p className="nexa-identity__hint">{texts.reviewText}</p>
              {failed && <Alert status="danger">{failed}</Alert>}
            </StepperPanel>
          </Stepper>
          <div className="nexa-finance-actions">
            {step > 0 && (
              <Button variant="secondary" disabled={busy} onClick={() => setStep(step - 1)}>
                {texts.previous}
              </Button>
            )}
            {current === "review" ? (
              <Button loading={busy} onClick={() => void submit()}>
                {texts.submit}
              </Button>
            ) : (
              <Button disabled={!ready} onClick={() => setStep(step + 1)}>
                {texts.next}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
