import {
  CONFIRM_DIALOG_ICON_PATH,
  CONFIRM_DIALOG_LABELS,
  matchesPhrase,
  resolveOptions,
  runConfirm,
  type ConfirmDialogLabels,
  type ConfirmDialogOptions,
  type ConfirmResult,
} from "@nexa-ui/core";
import { useId, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import { Button } from "../button/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "../dialog/dialog";
import { Input } from "../input/input";
import { PathIcon } from "../utils/icon";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";

export interface ConfirmDialogProps extends ConfirmDialogOptions {
  title?: ReactNode;
  description?: ReactNode;
  /** What will happen, as a list. */
  consequences?: readonly ReactNode[];
  /** More, between the list and the field. */
  children?: ReactNode;
  /** Does it. While a promise runs the button waits; a text or an error shows what went wrong. */
  onConfirm?: () => ConfirmResult | Promise<ConfirmResult>;
  onCancel?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A Button that opens it. */
  trigger?: ReactElement;
  /** The picture above the title. False for none. */
  icon?: ReactNode | false;
  labels?: Partial<ConfirmDialogLabels>;
}

/**
 * "Are you sure?", with a word to type for what can't be undone.
 *
 *   <ConfirmDialog
 *     trigger={<Button color="danger">Delete project</Button>}
 *     title="Delete this project?"
 *     phrase="acme-website"
 *     onConfirm={() => api.delete(id)}
 *   />
 */
export function ConfirmDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  ...props
}: ConfirmDialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  /** While it works, the dialog can't be closed. */
  const busy = useRef(false);
  const close = () => {
    if (busy.current) return;
    setOpen(false);
    props.onCancel?.();
  };
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      {trigger && (
        <Slot aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          {trigger}
        </Slot>
      )}
      {open && (
        <ConfirmContent
          {...props}
          busyRef={busy}
          onClose={close}
          onDone={() => {
            busy.current = false;
            setOpen(false);
          }}
        />
      )}
    </Dialog>
  );
}

/** Only there while it is open, so it starts empty every time. */
function ConfirmContent({
  color = "danger",
  phrase,
  ignoreCase,
  title,
  description,
  consequences = [],
  children,
  onConfirm,
  icon,
  labels,
  busyRef,
  onClose,
  onDone,
}: Omit<ConfirmDialogProps, "open" | "defaultOpen" | "onOpenChange" | "trigger" | "onCancel"> & {
  busyRef: { current: boolean };
  onClose: () => void;
  onDone: () => void;
}) {
  const texts = resolveOptions(CONFIRM_DIALOG_LABELS, labels);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const formId = useId();
  const right = matchesPhrase(typed, { phrase, ignoreCase });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    // A form around the button that opened it would get this too.
    event.stopPropagation();
    if (!right || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    const result = await runConfirm(onConfirm, texts);
    busyRef.current = false;
    if (result.close) return onDone();
    setBusy(false);
    setError(result.error);
  };
  return (
    <DialogContent size="sm" role="alertdialog" closeOnBackdropClick={false} showCloseButton={false}>
      {icon !== false && (
        <span className={`nexa-confirm__icon nexa-confirm__icon--${color}`} aria-hidden="true">
          {icon ?? <PathIcon d={CONFIRM_DIALOG_ICON_PATH} />}
        </span>
      )}
      <DialogTitle>{title ?? texts.title}</DialogTitle>
      {description != null && <DialogDescription>{description}</DialogDescription>}
      <DialogBody>
        <form className="nexa-confirm" id={formId} onSubmit={submit}>
          {consequences.length > 0 && (
            <ul className="nexa-confirm__consequences">
              {consequences.map((one, i) => (
                <li key={i}>{one}</li>
              ))}
            </ul>
          )}
          {children}
          {phrase && (
            <Input
              data-autofocus=""
              fullWidth
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={busy}
              label={
                <>
                  {texts.typeBefore} <strong className="nexa-confirm__phrase">{phrase}</strong>{" "}
                  {texts.typeAfter}
                </>
              }
              value={typed}
              onValueChange={setTyped}
            />
          )}
          {error && (
            <p className="nexa-confirm__error" role="alert">
              {error}
            </p>
          )}
        </form>
      </DialogBody>
      <DialogFooter>
        <Button
          variant="secondary"
          disabled={busy}
          data-autofocus={phrase ? undefined : ""}
          onClick={onClose}
        >
          {texts.cancel}
        </Button>
        <Button type="submit" form={formId} color={color} disabled={!right} loading={busy}>
          {busy ? texts.busy : texts.confirm}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
