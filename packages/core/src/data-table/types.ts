/** Every type of the DataTable. Nothing in here comes from TanStack, on purpose: see engine.ts. */

import type { PaginationAlign } from "../pagination/pagination";

export const DATA_TABLE_VARIANTS = ["outline", "plain"] as const;
export const DATA_TABLE_SIZES = ["sm", "md", "lg"] as const;
export const DATA_TABLE_PAGINATION_POSITIONS = ["top", "bottom", "both"] as const;
export const DATA_TABLE_FILTER_TYPES = ["text", "number", "date", "select"] as const;
export const DATA_TABLE_AGGREGATES = ["sum", "mean", "min", "max", "count", "unique"] as const;

export type DataTableVariant = (typeof DATA_TABLE_VARIANTS)[number];
/** How roomy the rows are. Users can change it with `showDensity`. */
export type DataTableSize = (typeof DATA_TABLE_SIZES)[number];
export type DataTableFilterType = (typeof DATA_TABLE_FILTER_TYPES)[number];
export type DataTableAlign = "start" | "center" | "end";
export type DataTablePin = "start" | "end";
export type DataTableDirection = "asc" | "desc";
export type DataTableAggregate = (typeof DATA_TABLE_AGGREGATES)[number];

/** From/to, for number and date filters. Dates are ISO text: "2026-12-22". Both ends count. */
export interface DataTableRange {
  min?: number | string;
  max?: number | string;
}
/** Text for "text", a range for "number" and "date", the chosen values for "select". */
export type DataTableFilterValue = string | DataTableRange | readonly string[];

// The type of a cell depends on the column, which TypeScript can't follow from an id.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableValue = any;

export interface DataTableColumn<T> {
  /** Unique. Also the property of the row to show, unless there is an `accessor`. */
  id: string;
  /** Title of the column. Also used in menus, for screen readers and in the CSV file. */
  header: string;
  /** Gets the value out of a row, e.g. `(row) => row.address.city`. */
  accessor?: (row: T) => DataTableValue;
  /** Value to text: what is shown, searched and grouped on. */
  format?: (value: DataTableValue, row: T) => string;
  align?: DataTableAlign;
  /**
   * This column has no data but buttons for the row. They stand next to each other at the end, and the
   * column can't be sorted, searched or grouped on, and isn't in the CSV file.
   */
  actions?: boolean;
  /** In px. Without it the browser divides the room. */
  width?: number;
  /** In px. Default: 60. */
  minWidth?: number;
  maxWidth?: number;
  /** Columns next to each other with the same text get one shared heading above them. */
  headerGroup?: string;

  /** Default: true. */
  sortable?: boolean;
  /** First click sorts from high to low. */
  sortDescFirst?: boolean;
  /** Your own order, from low to high. Empty values always go last and don't get here. */
  compare?: (a: DataTableValue, b: DataTableValue, rowA: T, rowB: T) => number;
  /** Take part in the search field. Default: true. */
  searchable?: boolean;
  /** Which filter this column has. None by default. */
  filter?: DataTableFilterType;
  /** Choices of a "select" filter. Default: every value in the data. */
  filterOptions?: ReadonlyArray<{ value: string; label: string }>;
  /** Your own test, in place of the one of `filter`. */
  filterFn?: (value: DataTableValue, filter: DataTableFilterValue, row: T) => boolean;

  /** These four are only about what the user may do. Default: true, when the table allows it. */
  hideable?: boolean;
  resizable?: boolean;
  reorderable?: boolean;
  pinnable?: boolean;
  /** Offer "Group by". Default: true, when the table allows it. */
  groupable?: boolean;
  /** One value for many rows, in group rows and in the footer. */
  aggregate?: DataTableAggregate | ((values: DataTableValue[], rows: T[]) => DataTableValue);
}

export interface DataTableSort {
  id: string;
  direction: DataTableDirection;
}

/** Everything the user can change. Plain data, so it can be saved as JSON. */
export interface DataTableState {
  /** The first one counts most. */
  sort: readonly DataTableSort[];
  search: string;
  /** By column id. */
  filters: Readonly<Record<string, DataTableFilterValue>>;
  /** From 1. */
  page: number;
  pageSize: number;
  /** Ids of the selected rows, also those on other pages. */
  selected: readonly string[];
  /** Ids of open rows and groups, or "all". */
  expanded: readonly string[] | "all";
  /** Column ids to group on, outermost first. */
  groupBy: readonly string[];
  hidden: readonly string[];
  /** Column ids from left to right. Columns that are not listed follow in their own order. */
  order: readonly string[];
  pinned: { readonly start: readonly string[]; readonly end: readonly string[] };
  /** In px, by column id. */
  widths: Readonly<Record<string, number>>;
  /** Chosen by the user; undefined follows the `size` option. */
  density?: DataTableSize;
}

export type DataTablePaginationPosition = (typeof DATA_TABLE_PAGINATION_POSITIONS)[number];
export type DataTableSelection = "none" | "single" | "multiple";
/** What the server does. The table then shows the rows as they come. */
export type DataTableManual = boolean | ReadonlyArray<"sort" | "filter" | "page">;

export interface DataTableOptions {
  variant?: DataTableVariant;
  size?: DataTableSize;
  striped?: boolean;
  /** Lines between the columns too. */
  gridLines?: boolean;
  /** Colour the row under the mouse. */
  hover?: boolean;
  /** Keep the header in view while the rows scroll, with `scrollBody` or a `maxHeight`. */
  stickyHeader?: boolean;
  /**
   * Only the rows scroll: the toolbar, header, totals and pagination stay in view. `true` makes the table at
   * most as high as the window, "parent" at most as high as the element around it, which needs a height.
   */
  scrollBody?: boolean | "parent";
  /** Cut long text off with "…" instead of wrapping. */
  truncate?: boolean;
  sortable?: boolean;
  /** Shift+click sorts on another column as well. */
  multiSort?: boolean;
  resizable?: boolean;
  /** Drag headers to another place (and "Move" in the column menu). */
  reorderable?: boolean;
  pinnable?: boolean;
  hideable?: boolean;
  groupable?: boolean;
  /** A menu in every header with all that can be done with the column. */
  columnMenu?: boolean;
  selection?: DataTableSelection;
  pagination?: boolean;
  /** Above the rows, below them, or both. */
  paginationPosition?: DataTablePaginationPosition;
  /** "split" puts the rows per page at the start and the page buttons at the end. */
  paginationAlign?: PaginationAlign;
  /** Filters behind a button in the header, or always visible below it. "none": a FilterBar has them. */
  filterDisplay?: "popover" | "row" | "none";
  /** Draw only the rows in view, for thousands of rows. Its rows always scroll, as with `scrollBody`; all rows get the same height. */
  virtual?: boolean;
  /** A footer with the `aggregate` of every column over all matching rows. */
  showTotals?: boolean;
  /** Toolbar: search field, column chooser, density menu and CSV button. */
  showSearch?: boolean;
  showColumns?: boolean;
  showDensity?: boolean;
  showExport?: boolean;
}

export type ResolvedDataTableOptions = Required<DataTableOptions>;
