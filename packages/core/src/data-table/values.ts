import { normalizeSearch } from "../combobox/combobox";
import type {
  DataTableColumn,
  DataTableFilterValue,
  DataTableRange,
  DataTableState,
  DataTableValue,
} from "./types";

/** Reading, comparing, filtering and adding up cell values. */

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === "" || Number.isNaN(value);

export function getColumnValue<T>(column: DataTableColumn<T>, row: T): DataTableValue {
  return column.accessor ? column.accessor(row) : (row as Record<string, unknown>)[column.id];
}

function valueToText(value: unknown): string {
  if (isEmpty(value)) return "";
  if (value instanceof Date) return toISODate(value);
  return Array.isArray(value) ? value.join(", ") : String(value);
}

/** The text of a cell: shown (unless you draw the cell yourself), searched and grouped on. */
export function getColumnText<T>(column: DataTableColumn<T>, row: T): string {
  const value = getColumnValue(column, row);
  return column.format ? column.format(value, row) : valueToText(value);
}

/** An aggregated value as text. A count is a plain number, whatever the column holds. */
export function getAggregateText<T>(column: DataTableColumn<T>, value: unknown, row: T | undefined): string {
  if (isEmpty(value)) return "";
  const counts = column.aggregate === "count" || column.aggregate === "unique";
  return column.format && !counts && row !== undefined ? column.format(value, row) : valueToText(value);
}

/** The day of a Date in the user's own time zone, as in the DatePicker. */
function toISODate(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  const two = (n: number) => String(n).padStart(2, "0");
  return `${String(date.getFullYear()).padStart(4, "0")}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

// Making a collator is slow and comparing with one is fast, so there is one for all.
// `numeric` puts "item 10" after "item 9".
let collator: Intl.Collator | undefined;

/** Low to high: numbers and dates by size, text as in a dictionary. */
export function compareValues(a: unknown, b: unknown): number {
  const isNumeric = (v: unknown): v is number | bigint | boolean | Date =>
    typeof v === "number" || typeof v === "bigint" || typeof v === "boolean" || v instanceof Date;
  if (isNumeric(a) && isNumeric(b)) return a < b ? -1 : a > b ? 1 : 0;
  collator ??= new Intl.Collator(undefined, { numeric: true });
  return collator.compare(valueToText(a), valueToText(b));
}

/**
 * Compares two values for the direction asked for. Rows without a value come
 * last both ways: nobody sorts a column to look at its empty cells.
 */
export function compareForSort<T>(
  column: DataTableColumn<T>,
  a: { value: unknown; row: T },
  b: { value: unknown; row: T },
  descending: boolean,
): number {
  const aEmpty = isEmpty(a.value);
  const bEmpty = isEmpty(b.value);
  if (aEmpty || bEmpty) return Number(aEmpty) - Number(bEmpty);
  const order = column.compare
    ? column.compare(a.value, b.value, a.row, b.row)
    : compareValues(a.value, b.value);
  return descending ? -order : order;
}

const isRange = (value: DataTableFilterValue): value is DataTableRange =>
  typeof value === "object" && !Array.isArray(value);

export function isFilterEmpty(value: DataTableFilterValue | undefined): boolean {
  if (value === undefined) return true;
  if (isRange(value)) return isEmpty(value.min) && isEmpty(value.max);
  return typeof value === "string" ? value.trim() === "" : value.length === 0;
}

/** Ids of the columns that filter right now. */
export function getActiveFilters(state: Pick<DataTableState, "filters">): string[] {
  return Object.keys(state.filters).filter((id) => !isFilterEmpty(state.filters[id]));
}

/** Does this row pass the filter of this column? */
export function matchesFilter<T>(column: DataTableColumn<T>, row: T, filter: DataTableFilterValue): boolean {
  const value = getColumnValue(column, row);
  if (column.filterFn) return column.filterFn(value, filter, row);
  if (typeof filter === "string")
    return normalizeSearch(getColumnText(column, row)).includes(normalizeSearch(filter.trim()));
  if (!isRange(filter)) {
    const values = Array.isArray(value) ? value : [value];
    return values.some((one) => filter.includes(valueToText(one)));
  }
  if (isEmpty(value)) return false;
  const { min, max } = filter;
  if (column.filter === "date") {
    // Only the day counts: "2026-12-22T15:30" is on or before "2026-12-22".
    const day = valueToText(value).slice(0, 10);
    return (isEmpty(min) || day >= String(min)) && (isEmpty(max) || day <= String(max));
  }
  return (isEmpty(min) || value >= Number(min)) && (isEmpty(max) || value <= Number(max));
}

/** Choices for a "select" filter: the column's own, or every value in the data. */
export function getFilterOptions<T>(
  column: DataTableColumn<T>,
  data: readonly T[],
): ReadonlyArray<{ value: string; label: string }> {
  if (column.filterOptions) return column.filterOptions;
  const options = new Map<string, string>();
  for (const row of data) {
    const value = getColumnValue(column, row);
    const many = Array.isArray(value);
    for (const one of many ? value : [value]) {
      const key = valueToText(one);
      if (key !== "" && !options.has(key)) options.set(key, many ? key : getColumnText(column, row));
    }
  }
  return [...options]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => compareValues(a.label, b.label));
}

/** One value for many rows. Undefined when there is nothing to add up. */
export function aggregateColumn<T>(column: DataTableColumn<T>, rows: readonly T[]): DataTableValue {
  const { aggregate } = column;
  if (!aggregate) return undefined;
  const all = rows.map((row) => getColumnValue(column, row));
  if (typeof aggregate === "function") return aggregate(all, [...rows]);
  const values = all.filter((value) => !isEmpty(value));
  if (aggregate === "count") return values.length;
  if (aggregate === "unique") return new Set(values.map(valueToText)).size;
  if (values.length === 0) return undefined;
  if (aggregate === "min" || aggregate === "max") {
    const sign = aggregate === "min" ? 1 : -1;
    return values.reduce((best, value) => (compareValues(value, best) * sign < 0 ? value : best));
  }
  const sum = values.reduce((total: number, value) => total + Number(value), 0);
  return aggregate === "sum" ? sum : sum / values.length;
}

/** The rows as a CSV file, in the order and with the columns given. */
export function getDataTableCsv<T>(
  allColumns: ReadonlyArray<DataTableColumn<T>>,
  rows: readonly T[],
  separator = ",",
): string {
  const columns = allColumns.filter((column) => !column.actions);
  const quote = (text: string) =>
    /["\r\n]/.test(text) || text.includes(separator) ? `"${text.replaceAll('"', '""')}"` : text;
  const cell = (column: DataTableColumn<T>, row: T) => {
    const value = getColumnValue(column, row);
    // Numbers stay numbers, so a spreadsheet can calculate with them.
    if (typeof value === "number") return String(value);
    const text = getColumnText(column, row);
    // A spreadsheet runs text that starts like this as a formula, also when a stranger typed it.
    return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  };
  return [
    columns.map((column) => quote(column.header)),
    ...rows.map((row) => columns.map((column) => quote(cell(column, row)))),
  ]
    .map((line) => line.join(separator))
    .join("\r\n");
}
