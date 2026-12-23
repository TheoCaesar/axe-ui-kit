import type { CalendarLabels } from "../calendar/calendar";
import type { DatePickerLabels } from "../date-picker/date-picker";
import type { PaginationLabels } from "../pagination/pagination";
import type { DataTableSize } from "./types";

/** Every text, so it can be translated. Pass only the ones you want to change. */
export interface DataTableLabels {
  search: string;
  clearSearch: string;
  columns: string;
  density: string;
  densities: Record<DataTableSize, string>;
  export: string;
  clearFilters: string;
  empty: string;
  noResults: string;
  loading: string;
  /** Read out after searching or filtering. */
  results: (count: number) => string;
  selected: (count: number) => string;
  selectAllMatching: (count: number) => string;
  clearSelection: string;
  selectPage: string;
  selectRow: string;
  /** Name of the right-click menu of a row. */
  rowMenu: string;
  selectGroup: string;
  expandRow: string;
  collapseRow: string;
  /** Heading of the column with the buttons that open a row. */
  details: string;
  columnMenu: (column: string) => string;
  sortAsc: string;
  sortDesc: string;
  clearSort: string;
  filter: (column: string) => string;
  filterMin: string;
  filterMax: string;
  filterFrom: string;
  filterTo: string;
  filterAny: string;
  clearFilter: string;
  groupBy: string;
  ungroup: (column: string) => string;
  /** Text of a group row. */
  group: (column: string, value: string, count: number) => string;
  /** A group of rows without a value. */
  emptyValue: string;
  pinStart: string;
  pinEnd: string;
  unpin: string;
  moveStart: string;
  moveEnd: string;
  hide: string;
  resize: (column: string) => string;
  /** Texts of the components used inside. */
  pagination?: Partial<PaginationLabels>;
  datePicker?: Partial<DatePickerLabels>;
  calendar?: Partial<CalendarLabels>;
}

export const DATA_TABLE_LABELS: DataTableLabels = {
  search: "Search",
  clearSearch: "Clear search",
  columns: "Columns",
  density: "Density",
  densities: { sm: "Compact", md: "Normal", lg: "Roomy" },
  export: "Export",
  clearFilters: "Clear filters",
  empty: "No data",
  noResults: "No results found",
  loading: "Loading…",
  results: (count) => (count === 1 ? "1 result" : `${count} results`),
  selected: (count) => `${count} selected`,
  selectAllMatching: (count) => `Select all ${count}`,
  clearSelection: "Clear selection",
  selectPage: "Select all rows on this page",
  selectRow: "Select row",
  rowMenu: "Row actions",
  selectGroup: "Select group",
  expandRow: "Show more",
  collapseRow: "Show less",
  details: "Details",
  columnMenu: (column) => `${column} options`,
  sortAsc: "Sort ascending",
  sortDesc: "Sort descending",
  clearSort: "Clear sort",
  filter: (column) => `Filter ${column}`,
  filterMin: "Min",
  filterMax: "Max",
  filterFrom: "From",
  filterTo: "To",
  filterAny: "All",
  clearFilter: "Clear",
  groupBy: "Group by this column",
  ungroup: (column) => `Stop grouping by ${column}`,
  group: (column, value, count) => `${column}: ${value} (${count})`,
  emptyValue: "None",
  pinStart: "Pin to start",
  pinEnd: "Pin to end",
  unpin: "Unpin",
  moveStart: "Move towards start",
  moveEnd: "Move towards end",
  hide: "Hide column",
  resize: (column) => `Resize ${column}`,
};
