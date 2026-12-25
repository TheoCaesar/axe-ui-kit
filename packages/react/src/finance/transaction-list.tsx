import {
  TRANSACTION_STATUS_COLORS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getCategoryColor,
  getFinanceBoxClassName,
  getTransactionIconPath,
  getTransactionLabels,
  getTransactionTime,
  groupTransactions,
  type FinanceBoxOptions,
  type Transaction,
  type TransactionLabels,
} from "@nexa-ui/core";
import { useId, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Badge } from "../badge/badge";
import { EmptyState } from "../empty-state/empty-state";
import { Skeleton } from "../skeleton/skeleton";
import { PathIcon } from "../utils/icon";
import { Amount } from "./amount";

/** The round picture before a transaction. Internal. */
export function TransactionIcon({ transaction, icon }: { transaction: Transaction; icon?: ReactNode }) {
  return (
    <span
      className="nexa-finance-icon nexa-finance-icon--category"
      style={{ "--nexa-category-color": getCategoryColor(transaction.category) } as CSSProperties}
      aria-hidden="true"
    >
      {icon ??
        (transaction.image ? (
          <img src={transaction.image} alt="" />
        ) : (
          <PathIcon d={getTransactionIconPath(transaction.category)} />
        ))}
    </span>
  );
}

export interface TransactionListProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  transactions: readonly Transaction[];
  /** Makes every row a button. */
  onSelect?: (transaction: Transaction) => void;
  /** Id of the one that is open. */
  selected?: string;
  /** Your own picture, for a category that the kit doesn't have. */
  renderIcon?: (transaction: Transaction) => ReactNode;
  /** Adds up each day. */
  showTotals?: boolean;
  /** Headings stay at the top while you scroll. */
  stickyDays?: boolean;
  hideAmounts?: boolean;
  loading?: boolean;
  /** Shown when there are none. */
  empty?: ReactNode;
  /** "2026-12-24", for a fixed "Today". */
  today?: string;
  locale?: string;
  labels?: Partial<TransactionLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Payments, grouped by day.
 *
 *   <TransactionList transactions={transactions} onSelect={open} showTotals />
 */
export function TransactionList({
  transactions,
  onSelect,
  selected,
  renderIcon,
  showTotals,
  stickyDays,
  hideAmounts,
  loading,
  empty,
  today,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: TransactionListProps) {
  const texts = getTransactionLabels(labels);
  const id = useId();
  const days = groupTransactions(transactions, { locale, today, labels });
  return (
    <div
      {...rest}
      aria-busy={loading || undefined}
      className={cx(
        getFinanceBoxClassName("transactions", { variant, bordered }),
        stickyDays && "nexa-transactions--sticky",
        className,
      )}
    >
      {loading ? (
        <div role="status">
          <span className={VISUALLY_HIDDEN_CLASS}>{texts.loading}</span>
          {[60, 45, 70, 50].map((width) => (
            <div key={width} className="nexa-transaction" aria-hidden="true">
              <Skeleton variant="circular" width={40} height={40} />
              <span className="nexa-transaction__text">
                <Skeleton variant="text" width={`${width}%`} />
              </span>
              <Skeleton variant="text" width={64} />
            </div>
          ))}
        </div>
      ) : days.length === 0 ? (
        (empty ?? <EmptyState size="sm" title={texts.empty} />)
      ) : (
        days.map((day) => (
          <section key={day.day} className="nexa-transactions__day" aria-labelledby={`${id}${day.day}`}>
            <div className="nexa-transactions__heading">
              <h3 id={`${id}${day.day}`} suppressHydrationWarning>
                {day.label}
              </h3>
              {showTotals && (
                <span className="nexa-transactions__total">
                  <span className={VISUALLY_HIDDEN_CLASS}>{texts.dayTotal} </span>
                  {day.totals.map((one) => (
                    <Amount
                      key={one.currency}
                      value={one.amount}
                      currency={one.currency}
                      locale={locale}
                      sign="always"
                      hidden={hideAmounts}
                    />
                  ))}
                </span>
              )}
            </div>
            <ul className="nexa-transactions__list" role="list">
              {day.transactions.map((one) => {
                const row = (
                  <>
                    <TransactionIcon transaction={one} icon={renderIcon?.(one)} />
                    <span className="nexa-transaction__text">
                      <span className="nexa-transaction__title">{one.title}</span>
                      <span className="nexa-transaction__detail" suppressHydrationWarning>
                        {[one.description, getTransactionTime(one.date, locale)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="nexa-transaction__end">
                      <Amount
                        value={one.amount}
                        currency={one.currency}
                        locale={locale}
                        sign="always"
                        color={one.status === "failed" || one.status === "cancelled" ? "none" : "income"}
                        crossed={one.status === "failed" || one.status === "cancelled"}
                        hidden={hideAmounts}
                      />
                      {one.status && one.status !== "completed" && (
                        <Badge size="sm" variant="subtle" color={TRANSACTION_STATUS_COLORS[one.status]}>
                          {texts.statuses[one.status]}
                        </Badge>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={one.id}>
                    {onSelect ? (
                      <button
                        type="button"
                        className={cx(
                          "nexa-transaction nexa-transaction--pressable",
                          one.id === selected && "nexa-transaction--selected",
                        )}
                        aria-current={one.id === selected || undefined}
                        onClick={() => onSelect(one)}
                      >
                        {row}
                      </button>
                    ) : (
                      <div className="nexa-transaction">{row}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
      {children}
    </div>
  );
}
