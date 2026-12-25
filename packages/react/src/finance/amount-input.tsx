import {
  cx,
  formatMoney,
  getCurrencyDecimals,
  getCurrencySymbol,
  type CurrencyGroup,
  type InputSize,
  type InputVariant,
} from "@nexa-ui/core";
import type { ReactNode } from "react";
import { NumberInput, type NumberInputProps } from "../number-input/number-input";
import { useControllableState } from "../utils/use-controllable-state";
import { CompactCurrencyPicker } from "./currency-picker";

export interface AmountInputProps extends Omit<
  NumberInputProps,
  "format" | "precision" | "buttons" | "prefix" | "suffix" | "labels" | "variant" | "size"
> {
  variant?: InputVariant;
  size?: InputSize;
  /** ISO code, such as "EUR". Decides the sign and the decimals. */
  currency?: string;
  defaultCurrency?: string;
  onCurrencyChange?: (currency: string) => void;
  /** Lets people choose one of these in the field. */
  currencies?: readonly string[];
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  groupCurrencies?: CurrencyGroup;
  /** What can be spent. Shown below the field, and more than this is an error. */
  available?: number;
  /** Text before that amount. */
  availableLabel?: string;
  /** Shown when more is filled in than is available. */
  tooMuchText?: ReactNode;
  /** Name of the currency list for screen readers. */
  currencyLabel?: string;
}

/**
 * A field for an amount of money.
 *
 *   <AmountInput label="Amount" currency="EUR" value={amount} onValueChange={setAmount} />
 *   <AmountInput label="Amount" currencies={["EUR", "USD"]} available={1250} />
 */
export function AmountInput({
  currency: currencyProp,
  defaultCurrency = "EUR",
  onCurrencyChange,
  currencies,
  groupCurrencies,
  available,
  availableLabel = "Available",
  tooMuchText = "This is more than you have.",
  currencyLabel = "Currency",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = 0,
  locale,
  helperText,
  errorText,
  invalid,
  className,
  size,
  disabled,
  readOnly,
  ...rest
}: AmountInputProps) {
  const [currency, setCurrency] = useControllableState({
    value: currencyProp,
    defaultValue: defaultCurrency,
    onChange: onCurrencyChange,
  });
  const [value, setValue] = useControllableState<number | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const tooMuch = available !== undefined && value !== null && value > available;
  const left =
    available === undefined
      ? undefined
      : `${availableLabel}: ${formatMoney(available, { currency, locale })}`;
  return (
    <NumberInput
      {...rest}
      className={cx("nexa-amount-input", className)}
      buttons="none"
      size={size}
      disabled={disabled}
      readOnly={readOnly}
      min={min}
      locale={locale}
      precision={getCurrencyDecimals(currency)}
      value={value}
      onValueChange={setValue}
      invalid={invalid || tooMuch}
      helperText={helperText ?? left}
      errorText={invalid && errorText != null ? errorText : tooMuch ? tooMuchText : errorText}
      prefix={getCurrencySymbol(currency, locale)}
      suffix={
        currencies ? (
          <CompactCurrencyPicker
            aria-label={currencyLabel}
            currencies={currencies}
            locale={locale}
            groupBy={groupCurrencies}
            size={size}
            disabled={disabled}
            readOnly={readOnly}
            value={currency}
            onValueChange={setCurrency}
          />
        ) : undefined
      }
    />
  );
}
