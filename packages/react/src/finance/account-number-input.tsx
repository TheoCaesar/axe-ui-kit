import {
  ACCOUNT_NUMBER_LABELS,
  APPROVED_ICON_PATH,
  VISUALLY_HIDDEN_CLASS,
  cleanAccountInput,
  cx,
  formatAccountInput,
  getAccountNumberError,
  getIbanLength,
  type AccountNumberLabels,
  type AccountNumberRules,
} from "@nexa-ui/core";
import { useState } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { Flag } from "./flag";
import { FormattedInput, type FormattedInputProps } from "./formatted-input";

export interface AccountNumberInputProps
  extends
    Omit<FormattedInputProps, "clean" | "format" | "type" | "value" | "onValueChange" | "prefix" | "suffix">,
    AccountNumberRules {
  /** Controlled value, without spaces. */
  value?: string;
  defaultValue?: string;
  /** `error` is null when the number is right. */
  onValueChange?: (value: string, error: string | null) => void;
  /** Texts for what can be wrong. */
  labels?: Partial<AccountNumberLabels>;
}

/**
 * A field for an IBAN or another account number. It finds typing mistakes before the payment is sent.
 *
 *   <AccountNumberInput label="IBAN" onValueChange={(iban, error) => …} />
 *   <AccountNumberInput label="Account number" type="account" digits={10} />
 */
export function AccountNumberInput({
  type = "iban",
  digits,
  countries,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  labels,
  invalid,
  errorText,
  className,
  onBlur,
  onFocus,
  ...rest
}: AccountNumberInputProps) {
  const rules = { type, digits, countries };
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next, getAccountNumberError(next, rules, labels)),
  });
  const [away, setAway] = useState(true);
  const error = getAccountNumberError(value, rules, labels);
  const right = value !== "" && !error;
  const country = type === "iban" && getIbanLength(value.slice(0, 2)) ? value.slice(0, 2) : null;
  // Not while somebody is still typing: every number is too short at first.
  const shown = away ? error : null;
  return (
    <FormattedInput
      autoComplete="off"
      spellCheck={false}
      autoCapitalize={type === "iban" ? "characters" : undefined}
      inputMode={type === "account" ? "numeric" : undefined}
      {...rest}
      className={cx("nexa-account-number", className)}
      clean={(text) => cleanAccountInput(text, rules)}
      format={(text) => formatAccountInput(text, rules)}
      value={value}
      onValueChange={setValue}
      invalid={invalid || !!shown}
      errorText={shown ?? errorText}
      onFocus={(event) => {
        setAway(false);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setAway(true);
        onBlur?.(event);
      }}
      prefix={country ? <Flag country={country} /> : undefined}
      suffix={
        right ? (
          <span className="nexa-account-number__right">
            <PathIcon d={APPROVED_ICON_PATH} />
            <span className={VISUALLY_HIDDEN_CLASS}>{labels?.valid ?? ACCOUNT_NUMBER_LABELS.valid}</span>
          </span>
        ) : undefined
      }
    />
  );
}
