import {
  APPROVAL_LABELS,
  APPROVED_ICON_PATH,
  SHIELD_ICON_PATH,
  cx,
  getErrorText,
  getFinanceBoxClassName,
  runCountdown,
  type ApprovalLabels,
  type FinanceBoxOptions,
} from "@nexa-ui/core";
import { useEffect, useId, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Alert } from "../alert/alert";
import { Button } from "../button/button";
import { CodeInput } from "../code-input/code-input";
import { PathIcon } from "../utils/icon";
import { useLatest } from "../utils/use-latest";
import { Amount } from "./amount";
import { DescriptionItem, DescriptionList } from "./description-list";

export interface TransactionApprovalProps extends FinanceBoxOptions, HTMLAttributes<HTMLDivElement> {
  amount?: number;
  currency?: string;
  /** What they are saying yes to, such as who gets the money. */
  items?: readonly { label: string; value: ReactNode }[];
  /** Where the code went, such as "+31 •••• 78". */
  sentTo?: string;
  codeLength?: number;
  /**
   * Checks the code on your server. Return `false`, or throw an Error with a text, when it is wrong.
   */
  onApprove: (code: string) => boolean | void | Promise<boolean | void>;
  /** Shows a button for people who didn't ask for this payment. */
  onReject?: () => void;
  /** Sends another code. */
  onResend?: () => void | Promise<void>;
  /** Seconds before another code can be asked. */
  resendAfter?: number;
  /** Seconds that a code can be used. */
  expiresIn?: number;
  /** Wrong codes until it stops. Your server has to count too. */
  maxAttempts?: number;
  locale?: string;
  labels?: Partial<ApprovalLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Says what will be paid, and asks for a one-time code.
 *
 *   <TransactionApproval amount={250} currency="EUR" sentTo="+31 •••• 78" onApprove={check} onResend={send} />
 */
export function TransactionApproval({
  amount,
  currency = "EUR",
  items = [],
  sentTo,
  codeLength = 6,
  onApprove,
  onReject,
  onResend,
  resendAfter = 30,
  expiresIn,
  maxAttempts = 3,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: TransactionApprovalProps) {
  const texts = { ...APPROVAL_LABELS, ...labels };
  const id = useId();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"open" | "checking" | "approved">("open");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [resent, setResent] = useState(false);
  /** Goes up with every new code, which starts the clocks again. */
  const [round, setRound] = useState(0);
  const [wait, setWait] = useState(resendAfter);
  const [expired, setExpired] = useState(false);
  const latest = useLatest(() => setExpired(true));
  useEffect(() => runCountdown(Date.now() + resendAfter * 1000, setWait), [round, resendAfter]);
  useEffect(() => {
    if (!expiresIn) return;
    return runCountdown(
      Date.now() + expiresIn * 1000,
      () => {},
      () => latest.current(),
    );
  }, [round, expiresIn, latest]);

  const blocked = attempts >= maxAttempts;
  const problem = blocked ? texts.blocked : expired ? texts.expired : error;
  const approve = async (value: string) => {
    if (value.length < codeLength || state !== "open" || blocked || expired) return;
    setState("checking");
    setError("");
    setResent(false);
    let wrong = "";
    try {
      if ((await onApprove(value)) === false) wrong = texts.wrong;
    } catch (reason) {
      wrong = getErrorText(reason, texts.wrong);
    }
    if (!wrong) {
      setState("approved");
      return;
    }
    const left = maxAttempts - attempts - 1;
    setAttempts(attempts + 1);
    setError(left > 0 ? `${wrong} ${texts.left(left)}` : wrong);
    setCode("");
    setState("open");
  };
  const resend = async () => {
    try {
      await onResend?.();
    } catch (reason) {
      setError(getErrorText(reason, texts.wrong));
      return;
    }
    setCode("");
    setError("");
    setAttempts(0);
    setExpired(false);
    setResent(true);
    setRound(round + 1);
  };

  return (
    <div
      role="group"
      aria-labelledby={`${id}title`}
      {...rest}
      className={cx(getFinanceBoxClassName("approval", { variant, bordered }), className)}
    >
      <div className="nexa-approval__header">
        <span className="nexa-finance-icon" aria-hidden="true">
          <PathIcon d={state === "approved" ? APPROVED_ICON_PATH : SHIELD_ICON_PATH} />
        </span>
        <h2 id={`${id}title`} className="nexa-finance-title">
          {texts.title}
        </h2>
        {amount !== undefined && (
          <Amount value={amount} currency={currency} locale={locale} size="xl" smallCents />
        )}
      </div>
      {items.length > 0 && (
        <DescriptionList divided>
          {items.map((item) => (
            <DescriptionItem key={item.label} label={item.label}>
              {item.value}
            </DescriptionItem>
          ))}
        </DescriptionList>
      )}
      {children}
      {state === "approved" ? (
        <Alert status="success">{texts.approved}</Alert>
      ) : (
        <>
          <form
            className="nexa-approval__form"
            onSubmit={(event) => {
              event.preventDefault();
              void approve(code);
            }}
          >
            <CodeInput
              label={texts.code}
              length={codeLength}
              value={code}
              onValueChange={setCode}
              onComplete={(value) => void approve(value)}
              disabled={blocked || expired}
              readOnly={state === "checking"}
              invalid={!!problem}
              errorText={problem}
              helperText={resent ? texts.resent : sentTo ? texts.sentTo(sentTo) : undefined}
            />
            <Button
              type="submit"
              fullWidth
              loading={state === "checking"}
              disabled={code.length < codeLength || blocked || expired}
            >
              {texts.approve}
            </Button>
          </form>
          <div className="nexa-approval__more">
            {onReject && (
              <Button size="sm" variant="ghost" color="danger" onClick={onReject}>
                {texts.reject}
              </Button>
            )}
            {onResend && (
              <Button
                size="sm"
                variant="ghost"
                disabled={wait > 0 && !blocked && !expired}
                onClick={() => void resend()}
              >
                {wait > 0 && !blocked && !expired ? texts.resendIn(wait) : texts.resend}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
