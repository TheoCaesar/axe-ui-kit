import { cx, getBudget, type BudgetInput, type BudgetLabels } from "@nexa-ui/core";
import { useId, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";

export interface BudgetBarProps
  extends BudgetInput, Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** What the budget is for, such as "Groceries" or "Daily limit". */
  label: ReactNode;
  icon?: ReactNode;
  /** Colour of the bar while there is enough left. Any CSS colour. */
  color?: string;
  /** Only the name and the bar. */
  compact?: boolean;
  labels?: Partial<BudgetLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * How much of a budget or limit is used. It turns orange near the end, and red when it is over.
 *
 *   <BudgetBar label="Groceries" spent={320} limit={400} currency="EUR" />
 */
export function BudgetBar({
  spent,
  limit,
  currency,
  warnAt,
  elapsed,
  locale,
  shortAmounts,
  uppercase,
  label,
  icon,
  color,
  compact,
  labels,
  className,
  style,
  ...rest
}: BudgetBarProps) {
  const id = useId();
  const view = getBudget(
    { spent, limit, currency, warnAt, elapsed, locale, shortAmounts, uppercase },
    labels,
  );
  return (
    <div
      {...rest}
      className={cx(
        "nexa-budget",
        `nexa-budget--${view.state}`,
        compact && "nexa-budget--compact",
        className,
      )}
      style={{ ...(color ? { "--nexa-budget-color": color } : {}), ...style } as CSSProperties}
    >
      <div className="nexa-budget__top">
        {icon != null && (
          <span className="nexa-budget__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span id={id} className="nexa-budget__label">
          {label}
        </span>
        <span className="nexa-budget__status" aria-hidden="true" suppressHydrationWarning>
          {view.status}
        </span>
      </div>
      <div
        className="nexa-budget__track"
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(view.percent)}
        aria-valuetext={view.spoken}
        suppressHydrationWarning
      >
        <span className="nexa-budget__bar" style={{ inlineSize: `${view.percent}%` }} />
        {view.mark !== null && (
          <span className="nexa-budget__mark" style={{ insetInlineStart: `${view.mark}%` }} />
        )}
      </div>
      {!compact && (
        <div className="nexa-budget__amounts" aria-hidden="true" suppressHydrationWarning>
          {view.amounts}
        </div>
      )}
    </div>
  );
}
