import {
  EXCHANGE_LABELS,
  TRANSACTION_ICON_PATHS,
  cx,
  formatMoney,
  getExchangeRate,
  getFinanceBoxClassName,
  roundMoney,
  type CurrencyGroup,
  type ExchangeLabels,
  type ExchangeRates,
  type ExchangeResult,
  type ExchangeValue,
  type FinanceBoxOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Button } from "../button/button";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { AmountInput } from "./amount-input";

export interface ExchangeConverterProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** What one unit of the same currency is worth in all others: `{ EUR: 1, USD: 1.08 }`. */
  rates: ExchangeRates;
  /** Which can be chosen. Default: all that have a rate. */
  currencies?: readonly string[];
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  groupCurrencies?: CurrencyGroup;
  /** Controlled value. */
  value?: ExchangeValue;
  defaultValue?: ExchangeValue;
  /** Also tells the result, the rate and the fee. */
  onValueChange?: (value: ExchangeResult) => void;
  /** Costs, in the currency that goes in. They are taken off before the exchange. */
  getFee?: (amount: number, from: string, to: string) => number;
  /** When the rates were made, such as `<RelativeTime />`. */
  updated?: ReactNode;
  locale?: string;
  labels?: Partial<ExchangeLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * From one currency to another. People can fill in either side.
 *
 *   <ExchangeConverter rates={{ EUR: 1, USD: 1.08, GBP: 0.85 }} />
 */
export function ExchangeConverter({
  rates,
  currencies = Object.keys(rates),
  groupCurrencies,
  value: valueProp,
  defaultValue = { amount: 100, from: currencies[0] ?? "EUR", to: currencies[1] ?? "USD" },
  onValueChange,
  getFee,
  updated,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: ExchangeConverterProps) {
  const texts = { ...EXCHANGE_LABELS, ...labels };
  const calculate = (value: ExchangeValue): ExchangeResult => {
    const { amount, from, to } = value;
    const rate = getExchangeRate(rates, from, to);
    const fee = amount ? (getFee?.(amount, from, to) ?? 0) : 0;
    const result = amount === null || rate === null ? null : roundMoney(Math.max(0, amount - fee) * rate, to);
    return { ...value, rate, fee, result };
  };
  const [value, setValue] = useControllableState<ExchangeValue>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(calculate(next)),
  });
  const now = calculate(value);
  const { from, to, rate } = now;
  const change = (next: Partial<ExchangeValue>) =>
    setValue({ amount: value.amount, from: value.from, to: value.to, ...next });

  return (
    <div {...rest} className={cx(getFinanceBoxClassName("exchange", { variant, bordered }), className)}>
      <AmountInput
        fullWidth
        label={texts.from}
        locale={locale}
        currencies={currencies}
        groupCurrencies={groupCurrencies}
        currency={from}
        onCurrencyChange={(next) => change(next === to ? { from: next, to: from } : { from: next })}
        value={value.amount}
        onValueChange={(amount) => change({ amount })}
      />
      <Button
        className="nexa-exchange__swap"
        variant="secondary"
        iconOnly
        aria-label={texts.swap}
        onClick={() => change({ from: to, to: from })}
      >
        <PathIcon d={TRANSACTION_ICON_PATHS.transfer} />
      </Button>
      <AmountInput
        fullWidth
        label={texts.to}
        locale={locale}
        currencies={currencies}
        groupCurrencies={groupCurrencies}
        currency={to}
        onCurrencyChange={(next) => change(next === from ? { from: to, to: next } : { to: next })}
        value={now.result}
        onValueChange={(result) => {
          if (!rate) return;
          // The fee depends on what goes in, so look for the amount that gives this result.
          const net = result === null ? null : result / rate;
          let amount = net;
          if (net !== null && getFee) for (let i = 0; i < 8; i++) amount = net + getFee(amount!, from, to);
          change({ amount: amount === null ? null : roundMoney(amount, from) });
        }}
        disabled={rate === null}
      />
      <div className="nexa-exchange__info" role="status">
        {rate === null ? (
          texts.noRate
        ) : (
          <span suppressHydrationWarning>
            {formatMoney(1, { currency: from, locale, decimals: "auto" })} ={" "}
            {formatMoney(rate, { currency: to, locale, decimals: 4 })}
          </span>
        )}
        {now.fee > 0 && (
          <span>
            {texts.fee}: {formatMoney(now.fee, { currency: from, locale })}
          </span>
        )}
        {updated != null && (
          <span>
            {texts.updated} {updated}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
