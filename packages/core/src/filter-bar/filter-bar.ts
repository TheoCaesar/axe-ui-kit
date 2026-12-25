import { DATA_TABLE_LABELS, type DataTableLabels } from "../data-table/labels";
import { resolveDataTableState } from "../data-table/data-table";
import type {
  DataTableColumn,
  DataTableFilterValue,
  DataTableRange,
  DataTableSize,
  DataTableState,
} from "../data-table/types";
import { getColumnText, getFilterOptions, isFilterEmpty, matchesFilter } from "../data-table/values";
import { normalizeSearch } from "../combobox/combobox";
import { getSelectText } from "../select/select";
import { cx } from "../utils/cx";
import { getSurfaceClassName, type SurfaceOptions } from "../utils/surface";

/**
 * Headless FilterBar: searching and filtering above a list. It reads the same
 * columns and the same state as the DataTable, so one state can drive both.
 * Without a table, `filterRows` gives the rows that are left.
 *
 *   div.nexa-filter-bar[role=search]
 *     div.nexa-filter-bar__views[role=group]     saved filters: "All", "Open", "Late"
 *     div.nexa-filter-bar__row
 *       div.nexa-input.nexa-filter-bar__search
 *       span.nexa-filter-bar__filter             one per filter, data-active while it does something
 *         button.nexa-filter-bar__edit           "Status: Open", opens a popover
 *         button.nexa-filter-bar__remove
 *       button.nexa-filter-bar__add              opens a menu with the other filters
 *       button.nexa-filter-bar__clear
 *       span.nexa-filter-bar__count[role=status]
 *       div.nexa-filter-bar__end                 your own buttons
 */

export interface FilterBarOptions extends SurfaceOptions {
  size?: DataTableSize;
}

/** A saved set of filters, such as "Open" or "Mine". */
export interface FilterBarView {
  value: string;
  label: string;
  filters?: Readonly<Record<string, DataTableFilterValue>>;
  search?: string;
}

/** The texts of a filter are those of the DataTable. */
export interface FilterBarLabels extends DataTableLabels {
  /** Name of the bar for screen readers. */
  bar: string;
  views: string;
  addFilter: string;
  removeFilter: (name: string) => string;
  /** Text of a filter that has a value: "Status: Open". */
  active: (name: string, value: string) => string;
  between: (from: string, to: string) => string;
  atLeast: (value: string) => string;
  atMost: (value: string) => string;
  after: (date: string) => string;
  before: (date: string) => string;
}

export const FILTER_BAR_LABELS: FilterBarLabels = {
  ...DATA_TABLE_LABELS,
  bar: "Search and filter",
  views: "Saved filters",
  addFilter: "Filter",
  removeFilter: (name) => `Remove filter ${name}`,
  active: (name, value) => `${name}: ${value}`,
  between: (from, to) => `${from} – ${to}`,
  atLeast: (value) => `from ${value}`,
  atMost: (value) => `up to ${value}`,
  after: (date) => `from ${date}`,
  before: (date) => `until ${date}`,
};

export const FILTER_BAR_CLASS = "nexa-filter-bar";
export const FILTER_BAR_ADD_ICON_PATH = "M12 5v14M5 12h14";

export function getFilterBarClassName(options: FilterBarOptions = {}): string {
  const { size = "md", variant = "plain", bordered } = options;
  return cx(getSurfaceClassName(FILTER_BAR_CLASS, { variant, bordered }), `${FILTER_BAR_CLASS}--${size}`);
}

/** The columns that can filter. */
export const getFilterColumns = <T>(columns: ReadonlyArray<DataTableColumn<T>>): Array<DataTableColumn<T>> =>
  columns.filter((column) => column.filter && !column.actions);

export interface FilterBarItems<T> {
  /** On screen: those that are always there, those with a value, and the one that was just added. */
  shown: Array<DataTableColumn<T>>;
  /** In the menu of "Filter". */
  others: Array<DataTableColumn<T>>;
}

export function getFilterBarItems<T>(
  columns: ReadonlyArray<DataTableColumn<T>>,
  state: Pick<DataTableState, "filters">,
  { pinned = [], added = null }: { pinned?: readonly string[]; added?: string | null } = {},
): FilterBarItems<T> {
  const all = getFilterColumns(columns);
  const isShown = ({ id }: DataTableColumn<T>) =>
    pinned.includes(id) || id === added || !isFilterEmpty(state.filters[id]);
  return { shown: all.filter(isShown), others: all.filter((column) => !isShown(column)) };
}

const formatDay = (day: string, locale?: string) => {
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? day
    : new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
};

/** What a filter does, in a few words: "Open, Late & 2 more", "from 10", "1 Dec 2026 – 24 Dec 2026". */
export function getFilterText<T>(
  column: DataTableColumn<T>,
  value: DataTableFilterValue | undefined,
  {
    data = [],
    locale,
    labels = FILTER_BAR_LABELS,
  }: { data?: readonly T[]; locale?: string; labels?: FilterBarLabels } = {},
): string {
  if (value === undefined || isFilterEmpty(value)) return "";
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    const options = getFilterOptions(column, data);
    return getSelectText(
      (value as readonly string[]).map((one) => options.find((option) => option.value === one)?.label ?? one),
      2,
    );
  }
  const { min, max } = value as DataTableRange;
  const date = column.filter === "date";
  const show = (one: number | string | undefined) => {
    if (one === undefined || one === "") return "";
    return date ? formatDay(String(one), locale) : new Intl.NumberFormat(locale).format(Number(one));
  };
  const [from, to] = [show(min), show(max)];
  if (from && to) return from === to ? from : labels.between(from, to);
  if (from) return date ? labels.after(from) : labels.atLeast(from);
  return date ? labels.before(to) : labels.atMost(to);
}

/** The filters of a saved view, on the first page. */
export function applyFilterView(state: DataTableState, view: FilterBarView): DataTableState {
  return { ...state, filters: view.filters ?? {}, search: view.search ?? "", page: 1 };
}

const toKey = (filters: Readonly<Record<string, DataTableFilterValue>> = {}, search = "") => {
  const active = Object.keys(filters)
    .filter((id) => !isFilterEmpty(filters[id]))
    .sort()
    .map((id) => {
      const value = filters[id]!;
      if (Array.isArray(value)) return [id, [...value].sort()];
      return typeof value === "string"
        ? [id, value]
        : [id, String((value as DataTableRange).min ?? ""), String((value as DataTableRange).max ?? "")];
    });
  return JSON.stringify([active, search.trim()]);
};

/** The view that does the same as the filters that are on now, or null. */
export function getActiveFilterView(
  views: readonly FilterBarView[],
  state: Pick<DataTableState, "filters" | "search">,
): string | null {
  const now = toKey(state.filters, state.search);
  return views.find((view) => toKey(view.filters, view.search) === now)?.value ?? null;
}

/** The rows that are left after searching and filtering, for a list that is not a DataTable. */
export function filterRows<T>(
  rows: readonly T[],
  columns: ReadonlyArray<DataTableColumn<T>>,
  state: Partial<DataTableState>,
): T[] {
  const { search, filters } = resolveDataTableState(state);
  const query = normalizeSearch(search.trim());
  const searched = columns.filter((column) => column.searchable !== false && !column.actions);
  const active = getFilterColumns(columns).filter(({ id }) => !isFilterEmpty(filters[id]));
  return rows.filter(
    (row) =>
      (!query || searched.some((column) => normalizeSearch(getColumnText(column, row)).includes(query))) &&
      active.every((column) => matchesFilter(column, row, filters[column.id]!)),
  );
}
