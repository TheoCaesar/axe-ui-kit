import {
  columnFilteringFeature,
  columnGroupingFeature,
  constructTable,
  createExpandedRowModel,
  createFilteredRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type Row,
} from "@tanstack/table-core";
import { storeReactivityBindings } from "@tanstack/table-core/store-reactivity-bindings";
import { normalizeSearch } from "../combobox/combobox";
import { clampPage, getPageCount } from "../pagination/pagination";
import type { DataTableColumn, DataTableManual, DataTableState } from "./types";
import {
  aggregateColumn,
  compareForSort,
  getActiveFilters,
  getColumnText,
  getColumnValue,
  matchesFilter,
} from "./values";

/**
 * The engine turns all rows into the rows on screen: search and filter, group,
 * sort, open rows and groups, and cut out one page.
 *
 * THE ONLY FILE THAT KNOWS TANSTACK TABLE. Its types stay in here, so it can be
 * replaced by our own code without anybody who uses the kit noticing. A
 * replacement has to keep `createDataTableEngine` and the types it exports;
 * engine.test.ts says what it must do. What a value is, how two of them
 * compare and when a filter matches is already our own code (values.ts).
 */

export interface DataTableEngineInput<T> {
  data: readonly T[];
  columns: ReadonlyArray<DataTableColumn<T>>;
  state: DataTableState;
  getRowId: (row: T, index: number) => string;
  /** Children of a row, for trees. */
  getSubRows?: (row: T) => readonly T[] | undefined;
  pagination: boolean;
  manual: DataTableManual;
  /** Number of rows on the server, when it does the paging. */
  rowCount?: number;
}

export interface DataTableEngineRow<T> {
  id: string;
  /** Of a group: its first row. */
  original: T;
  /** 0 for the outermost level of groups and trees. */
  depth: number;
  /** Rows below this one, open or not. */
  hasChildren: boolean;
  expanded: boolean;
  /** Only for group rows. */
  group?: { columnId: string; leaves: ReadonlyArray<DataTableRecord<T>> };
}

export interface DataTableRecord<T> {
  id: string;
  original: T;
}

export interface DataTableEngineResult<T> {
  /** What to show, in order. */
  rows: Array<DataTableEngineRow<T>>;
  /** Every row that passes the filters, on all pages, sorted. Includes closed rows, not groups. */
  matching: ReadonlyArray<DataTableRecord<T>>;
  /** Number of rows (or groups, or tree roots) to page through. */
  total: number;
  /** The current page, corrected when it doesn't exist (any more). */
  page: number;
  pageCount: number;
}

export interface DataTableEngine<T> {
  compute(input: DataTableEngineInput<T>): DataTableEngineResult<T>;
}

export function isManual(manual: DataTableManual, step: "sort" | "filter" | "page"): boolean {
  return typeof manual === "boolean" ? manual : manual.includes(step);
}

const features = tableFeatures({
  coreReactivityFeature: storeReactivityBindings(),
  columnFilteringFeature,
  globalFilteringFeature,
  columnGroupingFeature,
  rowSortingFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  groupedRowModel: createGroupedRowModel(),
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});
type Features = typeof features;
// TanStack wants an object type for rows; ours can be anything.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TRow = Row<Features, any>;
/** A group row has these too. */
type TGroupRow = TRow & { groupingColumnId?: string; leafRows?: TRow[] };

interface Search {
  query: string;
  ids: ReadonlySet<string>;
}

/** Remembers the last result while the inputs are the same objects. TanStack skips work when its inputs don't change. */
function memo<A extends readonly unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  let last: { args: A; result: R } | undefined;
  return (...args) => {
    if (!last || last.args.some((arg, i) => !Object.is(arg, args[i]))) last = { args, result: fn(...args) };
    return last.result;
  };
}

export function createDataTableEngine<T>(): DataTableEngine<T> {
  /** Set at the start of `compute`; TanStack calls the functions below during it. */
  let descending: ReadonlySet<string> = new Set();
  let searchTexts = new WeakMap<TRow, Map<string, string>>();
  let aggregates = new WeakMap<TRow, Map<string, unknown>>();

  const valueForSort = (column: DataTableColumn<T>, row: TGroupRow) => {
    if (!row.leafRows || row.groupingColumnId === column.id) return getColumnValue(column, row.original);
    let cache = aggregates.get(row);
    if (!cache) aggregates.set(row, (cache = new Map()));
    if (!cache.has(column.id)) {
      const leaves = row.leafRows.map((leaf) => leaf.original as T);
      cache.set(column.id, aggregateColumn(column, leaves));
    }
    return cache.get(column.id);
  };

  const toColumnDefs = memo((columns: ReadonlyArray<DataTableColumn<T>>) => {
    searchTexts = new WeakMap();
    aggregates = new WeakMap();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return columns.map((column): ColumnDef<Features, any> => ({
      id: column.id,
      accessorFn: (row: T) => getColumnValue(column, row),
      getGroupingValue: (row: T) => getColumnText(column, row),
      filterFn: (row: TRow, _id: string, filter) => matchesFilter(column, row.original as T, filter),
      // compareForSort deals with empty values. TanStack would skip groups, which have no value for it.
      sortUndefined: false,
      sortFn: (a: TRow, b: TRow) => {
        const desc = descending.has(column.id);
        const order = compareForSort(
          column,
          { value: valueForSort(column, a), row: a.original },
          { value: valueForSort(column, b), row: b.original },
          desc,
        );
        // Ours is final; TanStack turns it around for descending, so turn it back first.
        return desc ? -order : order;
      },
    }));
  });

  const search = (row: TRow, columnId: string, { query, ids }: Search) => {
    if (!ids.has(columnId)) return false;
    let texts = searchTexts.get(row);
    if (!texts) searchTexts.set(row, (texts = new Map()));
    let text = texts.get(columnId);
    if (text === undefined) {
      const column = byId.get(columnId);
      text = column ? normalizeSearch(getColumnText(column, row.original as T)) : "";
      texts.set(columnId, text);
    }
    return text.includes(query);
  };

  let byId = new Map<string, DataTableColumn<T>>();
  const toById = memo(
    (columns: ReadonlyArray<DataTableColumn<T>>) => new Map(columns.map((column) => [column.id, column])),
  );
  const toSearch = memo(
    (
      text: string,
      columns: ReadonlyArray<DataTableColumn<T>>,
      hidden: readonly string[],
    ): Search | undefined => {
      const query = normalizeSearch(text.trim());
      if (!query) return undefined;
      // A match in a hidden column would show a row without a visible reason.
      const shown = columns.filter(
        ({ id, searchable, actions }) => searchable !== false && !actions && !hidden.includes(id),
      );
      return { query, ids: new Set(shown.map(({ id }) => id)) };
    },
  );
  const toFilters = memo((filters: DataTableState["filters"]) =>
    getActiveFilters({ filters }).map((id) => ({ id, value: filters[id] })),
  );
  const toSorting = memo((sort: DataTableState["sort"], columns: ReadonlyMap<string, DataTableColumn<T>>) =>
    sort.filter(({ id }) => columns.has(id)).map(({ id, direction }) => ({ id, desc: direction === "desc" })),
  );
  const toGrouping = memo((groupBy: readonly string[]) => [...groupBy]);
  const none: string[] = [];
  const toExpanded = memo((expanded: DataTableState["expanded"]) =>
    expanded === "all" ? (true as const) : Object.fromEntries(expanded.map((id) => [id, true])),
  );
  const toPagination = memo((page: number, pageSize: number) => ({ pageIndex: page - 1, pageSize }));
  const toRecords = memo((rows: readonly TRow[]): Array<DataTableRecord<T>> =>
    rows.map((row) => ({ id: row.id, original: row.original as T })),
  );
  /** Groups are rows too in TanStack, so take the rows inside them. */
  const toLeaves = memo((rows: readonly TGroupRow[]): readonly TRow[] => rows.filter((row) => !row.leafRows));

  const toOptions = (input: DataTableEngineInput<T>, page: number) => {
    const { state, columns, getSubRows, manual } = input;
    return {
      data: input.data as T[],
      columns: toColumnDefs(columns),
      getRowId: input.getRowId,
      getSubRows: getSubRows as ((row: T) => T[] | undefined) | undefined,
      globalFilterFn: search,
      getColumnCanGlobalFilter: () => true,
      // A parent stays when one of its children matches.
      filterFromLeafRows: true,
      // The rows of an open group come on top of the page size, so pages don't shift.
      paginateExpandedRows: false,
      manualFiltering: isManual(manual, "filter"),
      manualSorting: isManual(manual, "sort"),
      manualPagination: !input.pagination || isManual(manual, "page"),
      autoResetPageIndex: false,
      autoResetExpanded: false,
      state: {
        globalFilter: toSearch(state.search, columns, state.hidden),
        columnFilters: toFilters(state.filters),
        sorting: toSorting(state.sort, byId),
        // A tree has levels already.
        grouping: getSubRows ? none : toGrouping(state.groupBy),
        expanded: toExpanded(state.expanded),
        pagination: toPagination(page, state.pageSize),
      },
    };
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let table: any;

  return {
    compute(input) {
      const { state, pagination, manual } = input;
      byId = toById(input.columns);
      descending = new Set(state.sort.filter(({ direction }) => direction === "desc").map(({ id }) => id));
      const apply = (page: number) => {
        const options = toOptions(input, page);
        if (table) table.setOptions((old: object) => ({ ...old, ...options }));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        else table = constructTable({ features, ...options } as any);
      };
      apply(Math.max(1, state.page));

      const all: readonly TGroupRow[] = table.getSortedRowModel().flatRows;
      const total = isManual(manual, "page")
        ? (input.rowCount ?? input.data.length)
        : table.getSortedRowModel().rows.length;
      const pageCount = pagination ? getPageCount(total, state.pageSize) : 1;
      const page = clampPage(state.page, pageCount);
      if (page !== state.page) apply(page);

      return {
        matching: toRecords(toLeaves(all)),
        total,
        page,
        pageCount,
        rows: table.getRowModel().rows.map((row: TGroupRow): DataTableEngineRow<T> => ({
          id: row.id,
          original: row.original,
          depth: row.depth,
          hasChildren: row.subRows.length > 0,
          expanded: row.subRows.length > 0 && (state.expanded === "all" || state.expanded.includes(row.id)),
          group: row.leafRows && {
            columnId: row.groupingColumnId!,
            leaves: row.leafRows.map((leaf) => ({ id: leaf.id, original: leaf.original as T })),
          },
        })),
      };
    },
  };
}
