import {
  AMOUNT_HIDDEN_LABEL,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getAmountView,
  type AmountOptions,
  type MoneyFormat,
} from "@nexa-ui/core";
import type { HTMLAttributes, Ref } from "react";

export interface AmountProps
  extends MoneyFormat, AmountOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color" | "children" | "hidden"> {
  /** In the main unit: 12.5 is €12.50. */
  value: number;
  /** Read by screen readers in place of an amount that is hidden. */
  hiddenLabel?: string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * An amount of money, written the way people do in that language.
 *
 *   <Amount value={-12.5} currency="EUR" sign="always" color="income" />
 */
export function Amount({
  value,
  currency,
  locale,
  sign,
  decimals,
  compact,
  uppercase,
  currencyDisplay,
  size,
  color,
  smallCents,
  hidden,
  crossed,
  hiddenLabel = AMOUNT_HIDDEN_LABEL,
  className,
  ...rest
}: AmountProps) {
  const view = getAmountView(
    value,
    { currency, locale, sign, decimals, compact, uppercase, currencyDisplay },
    { size, color, smallCents, hidden, crossed },
    hiddenLabel,
  );
  return (
    <span {...rest} className={cx(view.className, className)} suppressHydrationWarning>
      <span aria-hidden="true" className="nexa-amount__shown">
        {view.parts.map((part, i) => (
          <span key={i} className={`nexa-amount__${part.type}`} suppressHydrationWarning>
            {part.text}
          </span>
        ))}
      </span>
      <span className={VISUALLY_HIDDEN_CLASS} suppressHydrationWarning>
        {view.text}
      </span>
    </span>
  );
}
