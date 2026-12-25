import {
  APPROVED_ICON_PATH,
  EMPTY_TRANSFER,
  TRANSFER_LABELS,
  TRANSFER_STEPS,
  checkTransfer,
  cx,
  getTransactionDate,
  formatMoney,
  getErrorText,
  getFinanceBoxClassName,
  getSpendable,
  getToday,
  isPlanned,
  type FinanceBoxOptions,
  type Transfer,
  type TransferDraft,
  type TransferLabels,
  type TransferRules,
} from "@nexa-ui/core";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Alert } from "../alert/alert";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { Input } from "../input/input";
import { Step, Stepper, StepperList, StepperPanel } from "../stepper/stepper";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { AccountPicker } from "./account-picker";
import { Amount } from "./amount";
import { AmountInput } from "./amount-input";
import { DescriptionItem, DescriptionList } from "./description-list";
import { PayeePicker } from "./payee-picker";

export interface TransferFormProps
  extends
    TransferRules,
    FinanceBoxOptions,
    Omit<HTMLAttributes<HTMLDivElement>, "onSubmit" | "defaultValue"> {
  /** Controlled value: what is filled in. */
  value?: TransferDraft;
  defaultValue?: Partial<TransferDraft>;
  onValueChange?: (value: TransferDraft) => void;
  /**
   * Sends it. Return a promise: the button shows that it is busy until it is done. Throw an Error with a text when it
   * didn't work. Ask for a code in between with a TransactionApproval.
   */
  onSubmit: (transfer: Transfer) => void | Promise<void>;
  /** Shows a button for somebody new. */
  onAddPayee?: () => void;
  /** No field for a day in the future. */
  hideDate?: boolean;
  /** On the last screen, such as a link to the receipt. */
  children?: ReactNode;
  labels?: Partial<TransferLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Sends money in three steps: fill in, look at it once more, done.
 *
 *   <TransferForm accounts={accounts} payees={payees} onSubmit={(transfer) => api.send(transfer)} />
 */
export function TransferForm({
  accounts,
  payees,
  min,
  max,
  getFee,
  locale,
  value: valueProp,
  defaultValue,
  onValueChange,
  onSubmit,
  onAddPayee,
  hideDate,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: TransferFormProps) {
  const texts = { ...TRANSFER_LABELS, ...labels };
  const [draft, setDraft] = useControllableState<TransferDraft>({
    value: valueProp,
    defaultValue: {
      ...EMPTY_TRANSFER,
      // With one account there is nothing to choose.
      from: accounts.length === 1 ? accounts[0]!.id : null,
      ...defaultValue,
    },
    onChange: onValueChange,
  });
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [sent, setSent] = useState<Transfer | null>(null);
  const checked = checkTransfer(draft, { accounts, payees, min, max, getFee, locale }, labels);
  const errors = tried ? checked.errors : {};
  // What was sent stays on the last screen, also when the balance has changed.
  const transfer = sent ?? checked.transfer;
  const account = accounts.find((one) => one.id === draft.from);
  const change = (next: Partial<TransferDraft>) => setDraft({ ...draft, ...next });

  useEffect(() => {
    if (mistakes) root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [mistakes]);
  // The button that was pressed is gone, so the next heading gets the focus.
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) root.current?.querySelector<HTMLElement>(`[data-step="${step}"]`)?.focus();
    moved.current = true;
  }, [step]);

  const submit = async () => {
    if (!checked.transfer || busy) return;
    setBusy(true);
    setFailed("");
    try {
      await onSubmit(checked.transfer);
      setSent(checked.transfer);
      setStep(2);
    } catch (reason) {
      setFailed(getErrorText(reason, texts.failed));
    } finally {
      setBusy(false);
    }
  };
  const again = () => {
    setDraft({ ...EMPTY_TRANSFER, from: draft.from });
    setSent(null);
    setTried(false);
    setStep(0);
  };
  const day = (date: string) => getTransactionDate(date, locale);
  const money = (amount: number) => formatMoney(amount, { currency: transfer?.currency ?? "EUR", locale });

  return (
    <div
      role="group"
      aria-label={texts.title}
      {...rest}
      className={cx(getFinanceBoxClassName("transfer", { variant, bordered }), className)}
    >
      <div ref={root}>
        <Stepper value={step === 2 ? 3 : step} size="sm">
          <StepperList aria-label={texts.title}>
            {TRANSFER_STEPS.map((one) => (
              <Step key={one} label={texts.steps[one]} />
            ))}
          </StepperList>
          <StepperPanel step={0}>
            <form
              className="nexa-transfer__fields"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                setTried(true);
                if (checked.transfer) setStep(1);
                else setMistakes(mistakes + 1);
              }}
            >
              <span data-step="0" tabIndex={-1} className="nexa-transfer__start">
                {texts.title}
              </span>
              <AccountPicker
                fullWidth
                label={texts.from}
                accounts={accounts}
                locale={locale}
                value={draft.from}
                onValueChange={(from) => change({ from })}
                invalid={!!errors.from}
                errorText={errors.from}
              />
              <PayeePicker
                fullWidth
                showRecent
                label={texts.to}
                payees={payees}
                value={draft.to}
                onValueChange={(to) => change({ to })}
                onAdd={onAddPayee}
                invalid={!!errors.to}
                errorText={errors.to}
              />
              <AmountInput
                fullWidth
                label={texts.amount}
                locale={locale}
                currency={account?.currency ?? accounts[0]?.currency ?? "EUR"}
                available={account && getSpendable(account)}
                tooMuchText={texts.balanceError}
                value={draft.amount}
                onValueChange={(amount) => change({ amount })}
                invalid={!!errors.amount}
                errorText={errors.amount}
              />
              <Input
                fullWidth
                label={texts.reference}
                helperText={texts.referenceHelp}
                maxLength={140}
                value={draft.reference}
                onValueChange={(reference) => change({ reference })}
              />
              {!hideDate && (
                <DatePicker
                  fullWidth
                  label={texts.date}
                  helperText={draft.date ? undefined : texts.now}
                  min={getToday()}
                  locale={locale}
                  value={draft.date}
                  onValueChange={(date) => change({ date })}
                />
              )}
              <div className="nexa-finance-actions">
                <Button type="submit">{texts.next}</Button>
              </div>
            </form>
          </StepperPanel>
          <StepperPanel step={1}>
            <h2 data-step="1" tabIndex={-1} className="nexa-finance-title">
              {texts.reviewTitle}
            </h2>
            {transfer && (
              <>
                <Amount
                  value={transfer.amount}
                  currency={transfer.currency}
                  locale={locale}
                  size="xl"
                  smallCents
                />
                <DescriptionList divided>
                  <DescriptionItem label={texts.from} hint={transfer.from.number}>
                    {transfer.from.name}
                  </DescriptionItem>
                  <DescriptionItem label={texts.to} hint={transfer.to.number}>
                    {transfer.to.name}
                  </DescriptionItem>
                  {transfer.reference && (
                    <DescriptionItem label={texts.reference}>{transfer.reference}</DescriptionItem>
                  )}
                  <DescriptionItem label={texts.date}>
                    {isPlanned(transfer.date) ? day(transfer.date) : texts.now}
                  </DescriptionItem>
                  {getFee && (
                    <DescriptionItem label={texts.fee}>
                      {transfer.fee > 0 ? money(transfer.fee) : texts.free}
                    </DescriptionItem>
                  )}
                  {transfer.fee > 0 && (
                    <DescriptionItem label={texts.total}>
                      <strong>{money(transfer.amount + transfer.fee)}</strong>
                    </DescriptionItem>
                  )}
                </DescriptionList>
              </>
            )}
            {failed && <Alert status="danger">{failed}</Alert>}
            <div className="nexa-finance-actions">
              <Button variant="secondary" disabled={busy} onClick={() => setStep(0)}>
                {texts.back}
              </Button>
              <Button loading={busy} onClick={() => void submit()}>
                {texts.confirm}
              </Button>
            </div>
          </StepperPanel>
          <StepperPanel step="complete">
            <div className="nexa-finance-result">
              <span className="nexa-finance-result__icon" aria-hidden="true">
                <PathIcon d={APPROVED_ICON_PATH} />
              </span>
              <h2 data-step="2" tabIndex={-1} className="nexa-finance-title">
                {texts.doneTitle}
              </h2>
              {transfer && (
                <p>
                  {isPlanned(transfer.date)
                    ? texts.plannedText(money(transfer.amount), transfer.to.name, day(transfer.date))
                    : texts.doneText(money(transfer.amount), transfer.to.name)}
                </p>
              )}
              {children}
              <Button variant="secondary" onClick={again}>
                {texts.again}
              </Button>
            </div>
          </StepperPanel>
        </Stepper>
      </div>
    </div>
  );
}
