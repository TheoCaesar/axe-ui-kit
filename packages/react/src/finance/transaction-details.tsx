import {
  TRANSACTION_STATUS_COLORS,
  cx,
  getCategoryLabel,
  getFinanceBoxClassName,
  getTransactionDate,
  getTransactionLabels,
  type FinanceBoxOptions,
  type Transaction,
  type TransactionLabels,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Badge } from "../badge/badge";
import { CopyButton } from "../copy-button/copy-button";
import { Amount } from "./amount";
import { DescriptionItem, DescriptionList } from "./description-list";
import { TransactionIcon } from "./transaction-list";

export interface TransactionDetailsProps extends FinanceBoxOptions, HTMLAttributes<HTMLDivElement> {
  transaction: Transaction;
  /** Looks like a paper receipt, for printing or sharing. */
  receipt?: boolean;
  /** On the receipt: name or logo of the bank or shop. */
  brand?: ReactNode;
  icon?: ReactNode;
  /** More rows, below the ones of the transaction. */
  items?: readonly { label: string; value: ReactNode }[];
  /** Buttons at the bottom. They aren't printed. */
  actions?: ReactNode;
  locale?: string;
  labels?: Partial<TransactionLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Everything about one payment. With `receipt` it is a receipt.
 *
 *   <TransactionDetails transaction={payment} actions={<Button>Report a problem</Button>} />
 */
export function TransactionDetails({
  transaction: one,
  receipt,
  brand,
  icon,
  items = [],
  actions,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: TransactionDetailsProps) {
  const texts = getTransactionLabels(labels);
  const stopped = one.status === "failed" || one.status === "cancelled";
  const status = one.status ?? "completed";
  return (
    <div
      role="group"
      aria-label={`${receipt ? `${texts.receipt}, ` : ""}${one.title}`}
      {...rest}
      className={cx(
        getFinanceBoxClassName("transaction-details", { variant, bordered }),
        receipt && "nexa-transaction-details--receipt",
        className,
      )}
    >
      {receipt && (
        <div className="nexa-transaction-details__brand">
          <span>{brand}</span>
          <span>{texts.receipt}</span>
        </div>
      )}
      <div className="nexa-transaction-details__header">
        {!receipt && <TransactionIcon transaction={one} icon={icon} />}
        <Amount
          value={one.amount}
          currency={one.currency}
          locale={locale}
          size="xl"
          smallCents
          sign={receipt ? "never" : "always"}
          color={stopped ? "muted" : "none"}
        />
        <span className="nexa-transaction-details__title">{one.title}</span>
        <Badge variant="subtle" color={TRANSACTION_STATUS_COLORS[status]}>
          {texts.statuses[status]}
        </Badge>
        {stopped && <span className="nexa-transaction-details__note">{texts.notMoved}</span>}
      </div>
      <DescriptionList divided>
        <DescriptionItem label={texts.date}>
          <span suppressHydrationWarning>{getTransactionDate(one.date, locale)}</span>
        </DescriptionItem>
        {one.category && !receipt && (
          <DescriptionItem label={texts.category}>{getCategoryLabel(one.category, texts)}</DescriptionItem>
        )}
        {one.description && <DescriptionItem label={texts.description}>{one.description}</DescriptionItem>}
        {items.map((item) => (
          <DescriptionItem key={item.label} label={item.label}>
            {item.value}
          </DescriptionItem>
        ))}
        {one.reference && (
          <DescriptionItem
            label={texts.reference}
            action={
              !receipt && (
                <CopyButton
                  size="sm"
                  variant="ghost"
                  iconOnly
                  value={one.reference}
                  labels={{ copy: texts.copyReference }}
                />
              )
            }
          >
            {one.reference}
          </DescriptionItem>
        )}
      </DescriptionList>
      {children}
      {actions != null && <div className="nexa-transaction-details__actions">{actions}</div>}
    </div>
  );
}
