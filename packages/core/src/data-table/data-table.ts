import { getPageAfterResize } from "../pagination/pagination";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import type { DataTableEngineResult, DataTableEngineRow } from "./engine";
import type {
  DataTableColumn,
  DataTableDirection,
  DataTableFilterValue,
  DataTableOptions,
  DataTablePin,
  DataTableSize,
  DataTableState,
  ResolvedDataTableOptions,
} from "./types";
import { aggregateColumn, getAggregateText, getColumnText, isFilterEmpty } from "./values";

/**
 * Headless DataTable: rows and columns you can sort, search, filter, group,
 * select, open, page through and rearrange.
 *
 * Anatomy:
 *
 *   div.nexa-data-table                      root, modifier classes
 *     div.nexa-data-table__toolbar           search, own buttons, columns, density, export
 *     div.nexa-data-table__bulk              "3 selected" and what can be done with them
 *     div.nexa-data-table__frame
 *       div.nexa-data-table__scroller        scrolls both ways; has the behaviour of attachDataTable
 *         table.nexa-data-table__table
 *           caption, colgroup
 *           thead > tr > th.nexa-data-table__head   aria-sort
 *           tbody > tr.nexa-data-table__row > td.nexa-data-table__cell
 *           tfoot > tr > td
 *     div.nexa-data-table__footer            Pagination
 *
 * It is a real <table>, not role="grid": screen readers have good commands to
 * read tables, and every button and link in it stays in the normal Tab order.
 *
 * All that the user can change is in one plain object, DataTableState. The
 * functions here take a state and return the next one. Which rows that leads
 * to is worked out in engine.ts.
 */

export const DATA_TABLE_CLASS = "nexa-data-table";
export const DATA_TABLE_DEFAULT_MIN_WIDTH = 60;
export const DATA_TABLE_DEFAULT_WIDTH = 160;
/** Width of the columns with a checkbox or an open/close button, in px. */
export const DATA_TABLE_CONTROL_WIDTH = 48;
/** Height of a row in a `virtual` table, in px. */
export const DATA_TABLE_ROW_HEIGHTS: Record<DataTableSize, number> = { sm: 36, md: 48, lg: 64 };
export const DATA_TABLE_PAGE_SIZES = [10, 25, 50, 100] as const;

/** SVG path data (24×24, 2px stroke). */
export const DATA_TABLE_ICON_PATHS = {
  asc: "M12 19V5M5 12l7-7 7 7",
  desc: "M12 5v14M19 12l-7 7-7-7",
  unsorted: "m8 9 4-4 4 4M8 15l4 4 4-4",
  menu: "M12 5v.01M12 12v.01M12 19v.01",
  filter: "M4 5h16M7 12h10M10 19h4",
  columns: "M4 5h16v14H4zM9.5 5v14M14.5 5v14",
  density: "M4 6h16M4 12h16M4 18h16",
  export: "M12 4v11M7 11l5 5 5-5M5 20h14",
  chevron: "m9 18 6-6-6-6",
} as const;

export const DATA_TABLE_DEFAULTS: ResolvedDataTableOptions = {
  variant: "outline",
  size: "md",
  striped: false,
  gridLines: false,
  hover: true,
  stickyHeader: true,
  scrollBody: false,
  truncate: false,
  sortable: true,
  multiSort: true,
  resizable: false,
  reorderable: false,
  pinnable: false,
  hideable: true,
  groupable: false,
  columnMenu: false,
  selection: "none",
  pagination: true,
  paginationPosition: "bottom",
  paginationAlign: "start",
  filterDisplay: "popover",
  virtual: false,
  showTotals: false,
  showSearch: false,
  showColumns: false,
  showDensity: false,
  showExport: false,
};

export const DATA_TABLE_INITIAL_STATE: DataTableState = {
  sort: [],
  search: "",
  filters: {},
  page: 1,
  pageSize: 10,
  selected: [],
  expanded: [],
  groupBy: [],
  hidden: [],
  order: [],
  pinned: { start: [], end: [] },
  widths: {},
  density: undefined,
};

export function resolveDataTableOptions(options: DataTableOptions = {}): ResolvedDataTableOptions {
  return resolveOptions(DATA_TABLE_DEFAULTS, options);
}

export function resolveDataTableState(state: Partial<DataTableState> = {}): DataTableState {
  return resolveOptions(DATA_TABLE_INITIAL_STATE as Required<DataTableState>, state);
}

export function getDataTableClassName(options: DataTableOptions, state: DataTableState): string {
  const o = resolveDataTableOptions(options);
  const root = DATA_TABLE_CLASS;
  return cx(
    root,
    `${root}--${o.variant}`,
    `${root}--${state.density ?? o.size}`,
    o.striped && `${root}--striped`,
    o.gridLines && `${root}--grid-lines`,
    o.hover && `${root}--hover`,
    (o.stickyHeader || o.scrollBody) && `${root}--sticky-header`,
    o.scrollBody && `${root}--scroll-body`,
    o.scrollBody === "parent" && `${root}--scroll-parent`,
    (o.truncate || o.virtual) && `${root}--truncate`,
    o.virtual && `${root}--virtual`,
    isFixedLayout(state) && `${root}--fixed`,
  );
}

/** The row's own `id`, or else its place in the data. */
export function getDefaultRowId(row: unknown, index: number): string {
  const id = (row as { id?: unknown } | null)?.id;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
}

/* ---- Changing the state ------------------------------------------------- */

export function getSort(state: DataTableState, id: string): DataTableDirection | null {
  return state.sort.find((sort) => sort.id === id)?.direction ?? null;
}

/** Other rows come in front, so go back to where they can be seen. */
const firstPage = (state: DataTableState): DataTableState => ({ ...state, page: 1 });

/** Sorts on a column, or stops sorting on it (null). `keep`: next to the columns already sorted on. */
export function setSort(
  state: DataTableState,
  id: string,
  direction: DataTableDirection | null,
  keep = false,
): DataTableState {
  const index = state.sort.findIndex((sort) => sort.id === id);
  let sort = keep ? [...state.sort] : [];
  if (!direction) sort = sort.filter((one) => one.id !== id);
  else if (keep && index !== -1) sort[index] = { id, direction };
  else sort.push({ id, direction });
  return firstPage({ ...state, sort });
}

/** A click on a header: ascending, descending, unsorted. */
export function toggleSort(
  state: DataTableState,
  column: { id: string; sortDescFirst?: boolean },
  keep = false,
): DataTableState {
  const first = column.sortDescFirst ? "desc" : "asc";
  const second = column.sortDescFirst ? "asc" : "desc";
  const current = getSort(state, column.id);
  return setSort(state, column.id, current === null ? first : current === first ? second : null, keep);
}

export function setSearch(state: DataTableState, search: string): DataTableState {
  return firstPage({ ...state, search });
}

export function setFilter(
  state: DataTableState,
  id: string,
  value: DataTableFilterValue | undefined,
): DataTableState {
  const filters = { ...state.filters };
  if (value === undefined || isFilterEmpty(value)) delete filters[id];
  else filters[id] = value;
  return firstPage({ ...state, filters });
}

export function clearFilters(state: DataTableState): DataTableState {
  return firstPage({ ...state, filters: {}, search: "" });
}

export function setPageSize(state: DataTableState, pageSize: number): DataTableState {
  return { ...state, pageSize, page: getPageAfterResize(state.page, state.pageSize, pageSize) };
}

/** The engine corrects a page that doesn't exist. */
export function setPage(state: DataTableState, page: number): DataTableState {
  return { ...state, page };
}

/** Selects or deselects rows. With `single` a new one replaces the old one. */
export function selectRows(
  state: DataTableState,
  ids: readonly string[],
  selected: boolean,
  single = false,
): DataTableState {
  if (single) return { ...state, selected: selected ? ids.slice(0, 1) : [] };
  const next = new Set(state.selected);
  for (const id of ids) {
    if (selected) next.add(id);
    else next.delete(id);
  }
  return { ...state, selected: [...next] };
}

/** Shift+click: every id from one to the other, in the order on screen. */
export function getIdsBetween(ids: readonly string[], from: string | null, to: string): string[] {
  const a = from === null ? -1 : ids.indexOf(from);
  const b = ids.indexOf(to);
  return a === -1 || b === -1 ? [to] : ids.slice(Math.min(a, b), Math.max(a, b) + 1);
}

/** `openIds`: which rows are open now, needed to close one while `expanded` is "all". */
export function toggleExpanded(
  state: DataTableState,
  id: string,
  openIds: readonly string[] = [],
): DataTableState {
  const expanded = state.expanded === "all" ? openIds : state.expanded;
  const next = expanded.includes(id) ? expanded.filter((one) => one !== id) : [...expanded, id];
  return { ...state, expanded: next };
}

export function toggleGroupBy(state: DataTableState, id: string): DataTableState {
  const groupBy = state.groupBy.includes(id)
    ? state.groupBy.filter((one) => one !== id)
    : [...state.groupBy, id];
  return firstPage({ ...state, groupBy, expanded: [] });
}

export function setHidden(state: DataTableState, id: string, hidden: boolean): DataTableState {
  const others = state.hidden.filter((one) => one !== id);
  return { ...state, hidden: hidden ? [...others, id] : others };
}

export function setPin(state: DataTableState, id: string, pin: DataTablePin | null): DataTableState {
  const start = state.pinned.start.filter((one) => one !== id);
  const end = state.pinned.end.filter((one) => one !== id);
  if (pin === "start") start.push(id);
  if (pin === "end") end.unshift(id);
  return { ...state, pinned: { start, end } };
}

export function getPin(state: DataTableState, id: string): DataTablePin | null {
  if (state.pinned.start.includes(id)) return "start";
  return state.pinned.end.includes(id) ? "end" : null;
}

/** Puts a column before or after another one. */
export function moveColumn<T>(
  state: DataTableState,
  columns: ReadonlyArray<DataTableColumn<T>>,
  id: string,
  targetId: string,
  place: "before" | "after",
): DataTableState {
  if (id === targetId) return state;
  const move = (ids: readonly string[]) => {
    const next = ids.filter((one) => one !== id);
    next.splice(next.indexOf(targetId) + (place === "after" ? 1 : 0), 0, id);
    return next;
  };
  // Pinned columns have their own order. Dropped among them, a column becomes one of them.
  const pin = getPin(state, targetId);
  const pinned = setPin(state, id, pin).pinned;
  return {
    ...state,
    order: move(getColumnOrder(columns, state)),
    pinned: pin ? { ...pinned, [pin]: move(pinned[pin]) } : pinned,
  };
}

function getColumnOrder<T>(columns: ReadonlyArray<DataTableColumn<T>>, state: DataTableState): string[] {
  const ids = columns.map((column) => column.id);
  const known = state.order.filter((id) => ids.includes(id));
  return [...known, ...ids.filter((id) => !known.includes(id))];
}

/** Gives a column a width. `measured`: the widths of all columns now, so that the others stay as they are. */
export function resizeColumn<T>(
  state: DataTableState,
  column: DataTableColumn<T>,
  width: number,
  measured: Readonly<Record<string, number>> = {},
): DataTableState {
  const min = column.minWidth ?? DATA_TABLE_DEFAULT_MIN_WIDTH;
  const next = Math.round(Math.min(Math.max(width, min), column.maxWidth ?? Infinity));
  return { ...state, widths: { ...measured, ...state.widths, [column.id]: next } };
}

/** Back to the width the column started with. */
export function resetColumnWidth(state: DataTableState, id: string): DataTableState {
  const widths = { ...state.widths };
  delete widths[id];
  return { ...state, widths };
}

/* ---- Columns on screen -------------------------------------------------- */

export interface DataTableColumnView<T> {
  /** "select" and "expand" are the columns with checkboxes and open/close buttons. */
  kind: "data" | "select" | "expand";
  id: string;
  /** Undefined for the two special kinds. */
  column?: DataTableColumn<T>;
  pin: DataTablePin | null;
  /** The pinned column that borders on the ones that scroll. */
  pinEdge: boolean;
  /** Inline styles for every cell of the column. */
  style: Record<string, string>;
  /** Width for its <col>. Undefined: up to the browser. */
  width: number | undefined;
}

/** As soon as somebody resized a column, all of them have a width in px. */
export function isFixedLayout(state: DataTableState): boolean {
  return Object.keys(state.widths).length > 0;
}

/** The visible columns from start to end. Columns that are grouped on are left out: the group rows show them. */
export function getColumnViews<T>(
  columns: ReadonlyArray<DataTableColumn<T>>,
  state: DataTableState,
  parts: { select?: boolean; expand?: boolean; tree?: boolean } = {},
): Array<DataTableColumnView<T>> {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const isShown = (id: string) =>
    byId.has(id) && !state.hidden.includes(id) && (parts.tree || !state.groupBy.includes(id));
  const start = state.pinned.start.filter(isShown);
  const end = state.pinned.end.filter(isShown);
  const middle = getColumnOrder(columns, state).filter((id) => isShown(id) && getPin(state, id) === null);

  const fixed = isFixedLayout(state);
  const controls = [parts.select && "select", parts.expand && "expand"].filter((id) => !!id) as Array<
    "select" | "expand"
  >;
  const controlPin = start.length > 0 ? "start" : null;
  const views: Array<Omit<DataTableColumnView<T>, "pinEdge" | "style">> = [
    ...controls.map((kind) => ({
      kind,
      id: `nexa-${kind}`,
      pin: controlPin as DataTablePin | null,
      width: DATA_TABLE_CONTROL_WIDTH,
    })),
    ...[...start, ...middle, ...end].map((id) => {
      const column = byId.get(id)!;
      return {
        kind: "data" as const,
        id,
        column,
        pin: getPin(state, id),
        width: state.widths[id] ?? column.width ?? (fixed ? DATA_TABLE_DEFAULT_WIDTH : undefined),
      };
    }),
  ];
  return views.map((view, index) => {
    const pinEdge =
      (view.pin === "start" && views[index + 1]?.pin !== "start") ||
      (view.pin === "end" && views[index - 1]?.pin !== "end");
    const style: Record<string, string> = {};
    // How far from the edge depends on the real widths: attachDataTable measures them.
    if (view.pin) style[`inset-inline-${view.pin}`] = `var(--nexa-pin-${index}, 0px)`;
    if (!fixed && view.column) {
      if (view.column.minWidth) style["min-width"] = `${view.column.minWidth}px`;
      if (view.column.maxWidth) style["max-width"] = `${view.column.maxWidth}px`;
    }
    return { ...view, pinEdge, style };
  });
}

/** Width of the whole table once columns have a width in px. */
export function getTableWidth<T>(
  views: ReadonlyArray<DataTableColumnView<T>>,
  state: DataTableState,
): string | undefined {
  if (!isFixedLayout(state)) return undefined;
  return `${views.reduce((total, view) => total + (view.width ?? DATA_TABLE_DEFAULT_WIDTH), 0)}px`;
}

export interface DataTableHeaderGroup {
  key: string;
  /** Undefined for the columns without a shared heading. */
  label: string | undefined;
  span: number;
  pin: DataTablePin | null;
}

/** The row of shared headings above the columns. Empty when no visible column has one. */
export function getHeaderGroups<T>(views: ReadonlyArray<DataTableColumnView<T>>): DataTableHeaderGroup[] {
  if (!views.some((view) => view.column?.headerGroup)) return [];
  const groups: DataTableHeaderGroup[] = [];
  for (const view of views) {
    const label = view.column?.headerGroup;
    const last = groups[groups.length - 1];
    if (last && last.label === label && last.pin === view.pin && !view.pin) last.span += 1;
    else groups.push({ key: view.id, label, span: 1, pin: view.pin });
  }
  return groups;
}

export function getCellClassName<T>(view: DataTableColumnView<T>, part: "head" | "cell" = "cell"): string {
  const base = `${DATA_TABLE_CLASS}__${part}`;
  const align = view.column?.align ?? (view.column?.actions ? "end" : "start");
  return cx(
    base,
    view.kind !== "data" && `${DATA_TABLE_CLASS}__control`,
    align !== "start" && `${DATA_TABLE_CLASS}__cell--${align}`,
    view.pin && `${DATA_TABLE_CLASS}__cell--pinned`,
    view.pinEdge && `${DATA_TABLE_CLASS}__cell--edge-${view.pin}`,
  );
}

/** Screen readers expect aria-sort on one column at most: the one that counts most. */
export function getAriaSort(state: DataTableState, id: string): "ascending" | "descending" | undefined {
  const first = state.sort[0];
  if (first?.id !== id) return undefined;
  return first.direction === "asc" ? "ascending" : "descending";
}

/** What can be done with a column; each is false or true for one menu item. */
export function getColumnAbilities<T>(column: DataTableColumn<T>, options: DataTableOptions, tree = false) {
  const o = resolveDataTableOptions(options);
  return {
    sort: o.sortable && column.sortable !== false && !column.actions,
    filter: column.filter !== undefined,
    resize: o.resizable && column.resizable !== false,
    reorder: o.reorderable && column.reorderable !== false,
    pin: o.pinnable && column.pinnable !== false,
    hide: o.hideable && column.hideable !== false,
    group: o.groupable && column.groupable !== false && !column.actions && !tree,
  };
}

/** The column to swap places with, one step in this direction. Null at the end. */
export function getMoveTarget<T>(
  views: ReadonlyArray<DataTableColumnView<T>>,
  id: string,
  step: -1 | 1,
): string | null {
  const index = views.findIndex((view) => view.id === id);
  const target = views[index + step];
  return target?.kind === "data" && target.pin === views[index]!.pin ? target.id : null;
}

/* ---- Rows on screen ----------------------------------------------------- */

/** In a group row: one label over the first columns, then the totals of the others. */
export interface DataTableGroupCell<T> {
  view: DataTableColumnView<T>;
  span: number;
  /** True for the cell with the name of the group. */
  label: boolean;
  text: string;
}

export function getGroupCells<T>(
  views: ReadonlyArray<DataTableColumnView<T>>,
  row: DataTableEngineRow<T>,
): Array<DataTableGroupCell<T>> {
  const cells: Array<DataTableGroupCell<T>> = [];
  const rows = row.group?.leaves.map((leaf) => leaf.original) ?? [];
  let labelled = false;
  for (const view of views) {
    if (view.kind === "select") {
      cells.push({ view, span: 1, label: false, text: "" });
      continue;
    }
    const last = cells[cells.length - 1];
    // Only over neighbours that move along when scrolling sideways.
    // Not at the end: there a pinned cell is placed by its last column, and this one has the place of its first.
    if (last?.label && !view.column?.aggregate && view.pin === last.view.pin && view.pin !== "end") {
      last.span += 1;
      last.view = { ...last.view, pinEdge: view.pinEdge };
      continue;
    }
    const label = !labelled;
    labelled = true;
    const text = view.column
      ? getAggregateText(view.column, aggregateColumn(view.column, rows), rows[0])
      : "";
    cells.push({ view, span: 1, label, text: label ? "" : text });
  }
  return cells;
}

/** Name of a group: the text its rows have in common. */
export function getGroupValueText<T>(
  columns: ReadonlyArray<DataTableColumn<T>>,
  row: DataTableEngineRow<T>,
): { header: string; value: string } {
  const column = columns.find((one) => one.id === row.group?.columnId);
  return column
    ? { header: column.header, value: getColumnText(column, row.original) }
    : { header: "", value: "" };
}

/** Every row in the data by its id, children included, to find selected rows that are filtered away. */
export function getRowsById<T>(
  data: readonly T[],
  getRowId: (row: T, index: number) => string,
  getSubRows?: (row: T) => readonly T[] | undefined,
): Map<string, T> {
  const rows = new Map<string, T>();
  const add = (list: readonly T[]) =>
    list.forEach((row, index) => {
      rows.set(getRowId(row, index), row);
      add(getSubRows?.(row) ?? []);
    });
  add(data);
  return rows;
}

/** Ids of the rows to select when a row's checkbox is clicked: all those in it, for a group. */
export function getSelectableIds<T>(
  row: DataTableEngineRow<T>,
  isSelectable: (row: T) => boolean = () => true,
): string[] {
  const records = row.group?.leaves ?? [row];
  return records.filter(({ original }) => isSelectable(original)).map(({ id }) => id);
}

/** Checked, unchecked or in between, for one checkbox that stands for these rows. */
export function getSelectionState(
  ids: readonly string[],
  selected: ReadonlySet<string>,
): boolean | "indeterminate" {
  const count = ids.filter((id) => selected.has(id)).length;
  if (count === 0) return false;
  return count === ids.length ? true : "indeterminate";
}

/** Total of a column over all matching rows, as text. */
export function getTotalText<T>(column: DataTableColumn<T>, result: DataTableEngineResult<T>): string {
  const rows = result.matching.map((record) => record.original);
  return getAggregateText(column, aggregateColumn(column, rows), rows[0]);
}

/* ---- Only the rows in view ---------------------------------------------- */

export interface DataTableWindow {
  /** First row to draw. */
  start: number;
  /** One past the last row to draw. */
  end: number;
}

/** Which rows of a `virtual` table to draw: those in view and a few around them. */
export function getRowWindow(
  viewport: { scrollTop: number; height: number },
  rowHeight: number,
  count: number,
  extra = 8,
): DataTableWindow {
  const first = Math.floor(viewport.scrollTop / rowHeight);
  const visible = Math.ceil(viewport.height / rowHeight) + 1;
  const start = Math.max(0, Math.min(first, count - visible) - extra);
  return { start, end: Math.min(count, Math.max(0, first) + visible + extra) };
}

/** A click on something in the row that has its own use, so not on the row itself. */
export const DATA_TABLE_INTERACTIVE =
  "a, button, input, select, textarea, label, [role=button], [data-no-row-click]";
