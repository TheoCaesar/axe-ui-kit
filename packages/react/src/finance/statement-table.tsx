import {
  STATEMENT_LABELS,
  cx,
  getStatement,
  getStatementColumns,
  type StatementLabels,
  type StatementRow,
  type Transaction,
} from "@nexa-ui/core";
import { useMemo } from "react";
import { DataTable, type DataTableColumnDef, type DataTableProps } from "../data-table/data-table";
import { Amount } from "./amount";

export interface StatementTableProps extends Omit<
  DataTableProps<StatementRow>,
  "data" | "columns" | "labels" | "children"
> {
  transactions: readonly Transaction[];
  /** What was on the account before the first transaction. */
  openingBalance: number;
  /** Every transaction has to be in this one. */
  currency: string;
  /** More columns, after the description. */
  columns?: readonly DataTableColumnDef<StatementRow>[];
  /** Leaves out the totals above the table. */
  hideSummary?: boolean;
  /** No filter buttons in the header. */
  hideFilters?: boolean;
  statementLabels?: Partial<StatementLabels>;
  /** Texts of the table itself. */
  labels?: DataTableProps<StatementRow>["labels"];
}

/**
 * A bank statement: money in, money out, and the balance after each one. It is a DataTable, so it takes all options of
 * that one too: filters, columns to drag, pin or resize, rows that scroll, and so on.
 *
 *   <StatementTable transactions={december} openingBalance={1200} currency="EUR" showSearch showExport />
 */
export function StatementTable({
  transactions,
  openingBalance,
  currency,
  columns: extra,
  hideSummary,
  hideFilters,
  statementLabels,
  locale,
  className,
  caption,
  "aria-label": ariaLabel,
  ...rest
}: StatementTableProps) {
  const texts = { ...STATEMENT_LABELS, ...statementLabels };
  const statement = useMemo(
    () => getStatement(transactions, openingBalance, currency),
    [transactions, openingBalance, currency],
  );
  const columns = useMemo(() => {
    const [date, description, ...money] = getStatementColumns(currency, locale, statementLabels);
    const all = [date!, description!, ...(extra ?? []), ...money];
    return hideFilters ? all.map((one) => ({ ...one, filter: undefined })) : all;
  }, [currency, locale, statementLabels, extra, hideFilters]);
  const totals = [
    [texts.opening, statement.opening],
    [texts.moneyIn, statement.moneyIn],
    [texts.moneyOut, statement.moneyOut],
    [texts.closing, statement.closing],
  ] as const;
  return (
    <div className={cx("nexa-statement", className)}>
      {!hideSummary && (
        <dl className="nexa-statement__summary">
          {totals.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Amount value={value} currency={currency} locale={locale} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      <DataTable<StatementRow>
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.title}
        exportName="statement.csv"
        {...rest}
        aria-label={caption == null ? (ariaLabel ?? texts.title) : ariaLabel}
        caption={caption}
        locale={locale}
        data={statement.rows}
        columns={columns}
      />
    </div>
  );
}
