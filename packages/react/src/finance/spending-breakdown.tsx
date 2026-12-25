import {
  SPENDING_LABELS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  formatMoney,
  getFinanceBoxClassName,
  getSpendingRows,
  getSwatchColor,
  getTransactionIconPath,
  type FinanceBoxOptions,
  type SpendingItem,
  type SpendingLabels,
  type SpendingRow,
  type TransactionLabels,
} from "@nexa-ui/core";
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { DonutChart } from "../chart/charts";
import { EmptyState } from "../empty-state/empty-state";
import { PathIcon } from "../utils/icon";
import { Amount } from "./amount";

export interface SpendingBreakdownProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  /** What was spent per category. `getSpendingByCategory(transactions)` makes this list. */
  items: readonly SpendingItem[];
  currency: string;
  /** Such as "Spending in December". */
  label: string;
  /** A ring with the total, one bar in parts, or only the list. */
  chart?: "donut" | "bar" | "none";
  /** €1.2K in place of €1,200. */
  shortAmounts?: boolean;
  /** Letter of a short amount: K and M, or with `false` k and m. */
  uppercase?: boolean;
  /** Makes every category a button. */
  onSelect?: (row: SpendingRow) => void;
  /** Category that is chosen. */
  selected?: string;
  renderIcon?: (row: SpendingRow) => ReactNode;
  locale?: string;
  labels?: Partial<SpendingLabels>;
  /** Names of the categories. */
  transactionLabels?: Partial<TransactionLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Where the money went.
 *
 *   <SpendingBreakdown label="December" items={getSpendingByCategory(transactions)} currency="EUR" />
 */
export function SpendingBreakdown({
  items,
  currency,
  label,
  chart = "donut",
  shortAmounts,
  uppercase,
  onSelect,
  selected,
  renderIcon,
  locale,
  labels,
  transactionLabels,
  variant,
  bordered,
  className,
  ...rest
}: SpendingBreakdownProps) {
  const texts = { ...SPENDING_LABELS, ...labels };
  const short = { compact: shortAmounts, uppercase };
  const { rows, total } = getSpendingRows(items, currency, transactionLabels);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      className={cx(
        getFinanceBoxClassName("spending", { variant, bordered }),
        `nexa-spending--${chart}`,
        className,
      )}
    >
      {rows.length === 0 ? (
        <EmptyState size="sm" title={texts.empty} />
      ) : (
        <>
          {chart === "donut" ? (
            <DonutChart
              className="nexa-spending__donut"
              label={label}
              locale={locale}
              height={220}
              legend="none"
              showValues="none"
              maxSlices={rows.length}
              data={rows.map((row) => ({ label: row.label, value: row.amount, color: row.color }))}
              format={{ style: "currency", currency }}
              centerValue={formatMoney(total, { currency, locale, decimals: "auto", ...short })}
              centerLabel={texts.spent}
            />
          ) : (
            <div className="nexa-spending__total">
              <span>{texts.spent}</span>
              <Amount {...short} value={total} currency={currency} locale={locale} size="lg" />
            </div>
          )}
          {chart === "bar" && (
            <div className="nexa-spending__bar" aria-hidden="true">
              {rows.map((row) => (
                <span
                  key={row.category}
                  style={{ flexGrow: row.share, background: getSwatchColor(row.color) }}
                />
              ))}
            </div>
          )}
          <ul className="nexa-spending__list" role="list">
            {rows.map((row) => {
              const content = (
                <>
                  <span
                    className="nexa-finance-icon nexa-finance-icon--sm nexa-finance-icon--category"
                    style={{ "--nexa-category-color": getSwatchColor(row.color) } as CSSProperties}
                    aria-hidden="true"
                  >
                    {renderIcon?.(row) ?? <PathIcon d={getTransactionIconPath(row.category)} />}
                  </span>
                  <span className="nexa-spending__text">
                    <span className="nexa-spending__name">{row.label}</span>
                    <span className="nexa-spending__share" suppressHydrationWarning>
                      {percent.format(row.share)}
                      {!!row.change && (
                        <span
                          className={`nexa-spending__change nexa-spending__change--${row.change > 0 ? "more" : "less"}`}
                        >
                          <span aria-hidden="true">{row.change > 0 ? " ▲ " : " ▼ "}</span>
                          <span className={VISUALLY_HIDDEN_CLASS}>, </span>
                          {percent.format(Math.abs(row.change) / 100)}
                          <span className={VISUALLY_HIDDEN_CLASS}>
                            {" "}
                            {row.change > 0 ? texts.more : texts.less}
                          </span>
                        </span>
                      )}
                    </span>
                  </span>
                  <Amount {...short} value={row.amount} currency={currency} locale={locale} />
                </>
              );
              return (
                <li key={row.category}>
                  {onSelect ? (
                    <button
                      type="button"
                      className="nexa-spending__row nexa-spending__row--pressable"
                      aria-pressed={selected === undefined ? undefined : selected === row.category}
                      onClick={() => onSelect(row)}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="nexa-spending__row">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
