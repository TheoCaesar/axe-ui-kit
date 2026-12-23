import {
  DATA_TABLE_LABELS,
  DATA_TABLE_PAGE_SIZES,
  DATA_TABLE_ROW_HEIGHTS,
  attachDataTable,
  createDataTableEngine,
  createPointReference,
  cx,
  getActiveFilters,
  getCellClassName,
  getColumnViews,
  getDataTableClassName,
  getDataTableCsv,
  getDefaultRowId,
  getIdsBetween,
  getRowsById,
  getSelectableIds,
  getSelectionState,
  getTableWidth,
  getTotalText,
  isManual,
  moveColumn,
  resetColumnWidth,
  resizeColumn,
  resolveDataTableOptions,
  resolveDataTableState,
  resolveOptions,
  selectRows,
  setPage,
  setPageSize,
  toggleExpanded,
  type AttachedDataTable,
  type DataTableColumn,
  type DataTableEngineRow,
  type DataTableLabels,
  type DataTableManual,
  type DataTableOptions,
  type DataTableState,
  type DataTableValue,
} from "@nexa-ui/core";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { PointMenu } from "../menu/menu";
import { Pagination } from "../pagination/pagination";
import { Progress } from "../progress/progress";
import { downloadText } from "../utils/download";
import { useLatest } from "../utils/use-latest";
import { DataTableBody, isInRow, type OpenRowMenu } from "./data-table-body";
import { DataTableHeader, type DataTableChange } from "./data-table-header";
import { DataTableToolbar } from "./data-table-toolbar";
import { toCssStyle } from "./style";

/** A column, with what only React can draw. */
export interface DataTableColumnDef<T> extends DataTableColumn<T> {
  /** Draws the cell. Default: the value as text, see `format`. */
  cell?: (row: T, value: DataTableValue) => ReactNode;
  /** Draws the title. `header` stays the name for menus and screen readers. */
  renderHeader?: () => ReactNode;
  /** Content of the footer; gets every row that passes the filters. */
  footer?: (rows: T[]) => ReactNode;
}

export interface DataTableProps<T>
  extends DataTableOptions, Omit<HTMLAttributes<HTMLDivElement>, "children" | "aria-label"> {
  /** Name of the table for screen readers. Not needed with a `caption`. */
  "aria-label"?: string;
  /** Visible title above the table. */
  caption?: ReactNode;
  /** Keep this list the same object between renders (outside the component, or `useMemo`). */
  columns: ReadonlyArray<DataTableColumnDef<T>>;
  /** Keep this list the same object between renders too, until the data changes. */
  data: readonly T[];
  /** Unique id of a row. Default: its `id`, or else its place in the list. */
  getRowId?: (row: T, index: number) => string;

  /** Controlled state. Parts you leave out are kept by the table. */
  state?: Partial<DataTableState>;
  /** Starting state when uncontrolled. */
  defaultState?: Partial<DataTableState>;
  /** Called with the whole new state after everything the user does. */
  onStateChange?: (state: DataTableState) => void;

  /** Children of a row, which makes the table a tree. */
  getSubRows?: (row: T) => readonly T[] | undefined;
  /** Content below a row, opened with a button in front of it. */
  renderDetail?: (row: T) => ReactNode;
  /** Which rows have such content. Default: all of them. */
  hasDetail?: (row: T) => boolean;
  isRowSelectable?: (row: T) => boolean;
  /** Accessible name of a row's checkbox. */
  getRowLabel?: (row: T) => string;
  /** For the mouse only: also give the row a link or button that does the same. */
  onRowClick?: (row: T, event: MouseEvent<HTMLTableRowElement>) => void;
  getRowClassName?: (row: T) => string | undefined;

  /** What the server does: `true`, or some of "sort", "filter" and "page". */
  manual?: DataTableManual;
  /** Number of rows on the server, when it does the paging. */
  rowCount?: number;
  pageSizeOptions?: readonly number[];

  loading?: boolean;
  /** Shown in place of the rows. */
  error?: ReactNode;
  /** Shown when there is no data at all. */
  empty?: ReactNode;
  /** Height at which the table starts to scroll, such as 400 or "60vh". */
  maxHeight?: number | string;
  /** Your own buttons in the toolbar. */
  toolbar?: ReactNode;
  /** Buttons for the selected rows, or the one selected row. Give these whenever rows can be selected to do something. */
  bulkActions?: (selection: { ids: readonly string[]; rows: T[] }) => ReactNode;
  /**
   * Items of a right-click menu for a row: `<MenuItem>`s and what else fits in a Menu. Nothing for a row leaves
   * the browser's own menu. Not everybody finds a right-click, so offer the same with buttons, see `actions`.
   */
  rowMenu?: (row: T) => ReactNode;
  /** Name of the CSV file. */
  exportName?: string;
  /** Texts, for translation. */
  labels?: Partial<DataTableLabels>;
  /** For the dates in filters, e.g. "nl-NL". */
  locale?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A table to sort, search, filter, group, select, open, page through and rearrange.
 *
 *   const columns: DataTableColumnDef<Person>[] = [
 *     { id: "name", header: "Name" },
 *     { id: "age", header: "Age", align: "end", filter: "number" },
 *   ];
 *   <DataTable aria-label="People" columns={columns} data={people} showSearch />
 *
 * Everything the user changes is in one object: read it with `onStateChange`,
 * set (parts of) it with `state` or `defaultState`.
 */
export function DataTable<T>({
  variant,
  size,
  striped,
  gridLines,
  hover,
  stickyHeader,
  scrollBody,
  truncate,
  sortable,
  multiSort,
  resizable,
  reorderable,
  pinnable,
  hideable,
  groupable,
  columnMenu,
  selection,
  pagination,
  paginationPosition,
  paginationAlign,
  filterDisplay,
  virtual,
  showTotals,
  showSearch,
  showColumns,
  showDensity,
  showExport,
  "aria-label": ariaLabel,
  caption,
  columns,
  data,
  getRowId = getDefaultRowId,
  state: stateProp,
  defaultState,
  onStateChange,
  getSubRows,
  renderDetail,
  hasDetail = () => true,
  isRowSelectable = () => true,
  getRowLabel,
  onRowClick,
  getRowClassName,
  manual = false,
  rowCount,
  pageSizeOptions = DATA_TABLE_PAGE_SIZES,
  loading = false,
  error,
  empty,
  maxHeight,
  toolbar,
  bulkActions,
  rowMenu,
  exportName = "table.csv",
  labels: labelsProp,
  locale,
  className,
  ...rest
}: DataTableProps<T>) {
  const options = resolveDataTableOptions({
    variant,
    size,
    striped,
    gridLines,
    hover,
    stickyHeader,
    // Without a height to scroll in, `virtual` would draw every row after all.
    scrollBody: scrollBody || (virtual && !renderDetail && maxHeight === undefined),
    truncate,
    sortable,
    multiSort,
    resizable,
    reorderable,
    pinnable,
    hideable,
    groupable,
    columnMenu,
    selection,
    pagination,
    paginationPosition,
    paginationAlign,
    filterDisplay,
    // Opened content has any height, and `virtual` needs to know heights beforehand.
    virtual: virtual && !renderDetail,
    showTotals,
    showSearch,
    showColumns,
    showDensity,
    showExport,
  });
  const labels: DataTableLabels = { ...DATA_TABLE_LABELS, ...labelsProp };
  const selectable = options.selection !== "none";
  const single = options.selection === "single";
  const tree = getSubRows !== undefined;

  const [inner, setInner] = useState(() => resolveDataTableState(defaultState));
  const state = useMemo(
    () => resolveOptions(inner as Required<DataTableState>, stateProp) as DataTableState,
    [inner, stateProp],
  );
  const [engine] = useState(() => createDataTableEngine<T>());
  const result = useMemo(
    () =>
      engine.compute({
        data,
        columns,
        state,
        getRowId,
        getSubRows,
        pagination: options.pagination,
        manual,
        rowCount,
      }),
    [engine, data, columns, state, getRowId, getSubRows, options.pagination, manual, rowCount],
  );
  const { rows, page } = result;

  // Two changes can come right after each other (page size and page), before a new render.
  const newestRef = useLatest<DataTableState>({ ...state, page });
  const change: DataTableChange = (update) => {
    const next = update(newestRef.current);
    newestRef.current = next;
    setInner(next);
    onStateChange?.(next);
  };

  const views = getColumnViews(columns, state, {
    select: selectable,
    expand: renderDetail !== undefined,
    tree,
  });
  const selected = useMemo(() => new Set(state.selected), [state.selected]);
  const pageIds = [...new Set(rows.flatMap((row) => getSelectableIds(row, isRowSelectable)))];

  /** The row clicked last; Shift+click selects from there. */
  const anchorRef = useRef<string | null>(null);
  const select = (row: DataTableEngineRow<T>, checked: boolean, shift: boolean) => {
    const order = rows.filter((one) => !one.group && isRowSelectable(one.original)).map((one) => one.id);
    const range = shift && !row.group && !single;
    const ids = range
      ? getIdsBetween(order, anchorRef.current, row.id)
      : getSelectableIds(row, isRowSelectable);
    anchorRef.current = row.id;
    change((old) => selectRows(old, ids, checked, single));
  };
  /* The mouse, scrolling and measuring: see attachDataTable. */
  const scrollerRef = useRef<HTMLDivElement>(null);
  const attachedRef = useRef<AttachedDataTable>(null);
  const [viewport, setViewport] = useState({ scrollTop: 0, height: 0 });
  const rowHeight = DATA_TABLE_ROW_HEIGHTS[state.density ?? options.size];
  const latest = useLatest({ change, columns, virtual: options.virtual });
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const attached = attachDataTable(scroller, {
      isRtl: () => getComputedStyle(scroller).direction === "rtl",
      onResize: (id, width, measured) => {
        const column = latest.current.columns.find((one) => one.id === id);
        if (column) latest.current.change((old) => resizeColumn(old, column, width, measured));
      },
      onResizeReset: (id) => latest.current.change((old) => resetColumnWidth(old, id)),
      onMove: (id, target, place) =>
        latest.current.change((old) => moveColumn(old, latest.current.columns, id, target, place)),
      onViewport: (next) => {
        if (latest.current.virtual) setViewport(next);
      },
    });
    attachedRef.current = attached;
    return attached.detach;
  }, [latest]);
  useLayoutEffect(() => attachedRef.current?.update());

  // Start a new page, search or order at the top.
  const { search, sort, filters } = state;
  useLayoutEffect(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }, [page, search, sort, filters]);

  /** The row with an open right-click menu. */
  const [menu, setMenu] = useState<OpenRowMenu | null>(null);
  const menuRow = menu && rows.find((row) => row.id === menu.id && !row.group);
  const menuItems = menuRow && rowMenu?.(menuRow.original);
  const openRowMenu = (row: DataTableEngineRow<T>, event: MouseEvent<HTMLTableRowElement>) => {
    if (event.defaultPrevented || !isInRow(event) || isTextField(event.target)) return;
    const items = rowMenu?.(row.original);
    if (items == null || items === false) return;
    event.preventDefault();
    setMenu((old) => ({
      id: row.id,
      count: (old?.count ?? 0) + 1,
      // From the keyboard there is no pointer: browsers report button 0 instead of 2.
      focus: event.button === 2 ? "none" : "first",
      reference: createPointReference(event.clientX, event.clientY, event.currentTarget),
    }));
  };

  const exportCsv = () => {
    const shown = views.flatMap((view) => view.column ?? []);
    downloadText(
      getDataTableCsv(
        shown,
        result.matching.map((record) => record.original),
      ),
      exportName,
    );
  };

  const toggle = (id: string) => {
    const open = [...result.matching.map((record) => record.id), ...rows.map((row) => row.id)];
    change((old) => toggleExpanded(old, id, open));
  };
  const filtering = state.search.trim() !== "" || getActiveFilters(state).length > 0;
  const checkboxSize = (state.density ?? options.size) === "sm" ? "sm" : "md";
  const totals =
    result.matching.length > 0 &&
    views.some(
      ({ column }) => (column as DataTableColumnDef<T>)?.footer || (options.showTotals && column?.aggregate),
    );
  const matchingIds = result.matching.filter(({ original }) => isRowSelectable(original)).map(({ id }) => id);
  const total = isManual(manual, "page") ? result.total : result.matching.length;

  const pager = options.pagination && error == null && (
    <div className="nexa-data-table__footer">
      <Pagination
        size="sm"
        align={options.paginationAlign}
        total={result.total}
        page={page}
        pageSize={state.pageSize}
        pageSizeOptions={pageSizeOptions}
        showRange
        labels={labels.pagination}
        onPageChange={(next) => change((old) => setPage(old, next))}
        onPageSizeChange={(next) => change((old) => setPageSize(old, next))}
      />
    </div>
  );

  return (
    <div
      {...rest}
      className={cx(getDataTableClassName(options, state), className)}
      aria-busy={loading || undefined}
    >
      <DataTableToolbar
        columns={columns}
        state={state}
        options={options}
        labels={labels}
        change={change}
        onExport={exportCsv}
      >
        {toolbar}
      </DataTableToolbar>
      {selectable && (!single || bulkActions) && state.selected.length > 0 && (
        <div className="nexa-data-table__bulk">
          <span className="nexa-data-table__count">{labels.selected(state.selected.length)}</span>
          {!single && !isManual(manual, "page") && matchingIds.some((id) => !selected.has(id)) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => change((old) => selectRows(old, matchingIds, true))}
            >
              {labels.selectAllMatching(matchingIds.length)}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => change((old) => ({ ...old, selected: [] }))}>
            {labels.clearSelection}
          </Button>
          <span className="nexa-data-table__spacer" />
          {bulkActions && <BulkActions {...{ state, data, getRowId, getSubRows, bulkActions }} />}
        </div>
      )}
      {options.paginationPosition !== "bottom" && pager}
      <div className="nexa-data-table__frame">
        {loading && rows.length > 0 && (
          <div className="nexa-data-table__progress">
            <Progress size="sm" aria-label={labels.loading} />
          </div>
        )}
        <div
          ref={scrollerRef}
          className="nexa-data-table__scroller"
          role="group"
          aria-label={ariaLabel}
          style={{ maxHeight }}
        >
          <table
            className="nexa-data-table__table"
            aria-label={ariaLabel}
            aria-rowcount={options.virtual ? rows.length + 1 : undefined}
            style={{ width: getTableWidth(views, state) }}
          >
            {caption != null && <caption className="nexa-data-table__caption">{caption}</caption>}
            <colgroup>
              {views.map((view) => (
                <col key={view.id} style={{ width: view.width }} />
              ))}
            </colgroup>
            <DataTableHeader
              views={views}
              columns={columns}
              data={data}
              state={state}
              options={options}
              labels={labels}
              locale={locale}
              tree={tree}
              change={change}
              selectAll={
                single ? (
                  <span className="nexa-data-table__sr-only">{labels.selectRow}</span>
                ) : (
                  <Checkbox
                    size={checkboxSize}
                    aria-label={labels.selectPage}
                    checked={getSelectionState(pageIds, selected)}
                    disabled={pageIds.length === 0}
                    onCheckedChange={(checked) => change((old) => selectRows(old, pageIds, checked))}
                  />
                )
              }
            />
            <DataTableBody
              rows={rows}
              views={views}
              columns={columns}
              state={state}
              selected={selected}
              labels={labels}
              tree={tree}
              single={single}
              checkboxSize={checkboxSize}
              firstIndex={options.pagination && !isManual(manual, "page") ? (page - 1) * state.pageSize : 0}
              rowHeight={options.virtual ? rowHeight : undefined}
              viewport={viewport}
              loading={loading}
              error={error}
              message={filtering ? labels.noResults : (empty ?? labels.empty)}
              select={select}
              toggle={toggle}
              renderDetail={renderDetail}
              hasDetail={hasDetail}
              isRowSelectable={isRowSelectable}
              getRowLabel={getRowLabel}
              onRowClick={onRowClick}
              onRowMenu={rowMenu && openRowMenu}
              setRowMenu={setMenu}
              menuRowId={menuItems ? menuRow?.id : undefined}
              getRowClassName={getRowClassName}
            />
            {totals && (
              <tfoot className="nexa-data-table__totals">
                <tr>
                  {views.map((view) => {
                    const column = view.column as DataTableColumnDef<T> | undefined;
                    return (
                      <td key={view.id} className={getCellClassName(view)} style={toCssStyle(view.style)}>
                        {column?.footer
                          ? column.footer(result.matching.map((record) => record.original))
                          : column && options.showTotals && getTotalText(column, result)}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
      <span className="nexa-data-table__sr-only" role="status">
        {loading ? labels.loading : filtering ? labels.results(total) : ""}
      </span>
      {options.paginationPosition !== "top" && pager}
      {menu && menuItems && (
        <PointMenu
          key={menu.count}
          size="sm"
          reference={menu.reference}
          focus={menu.focus}
          onClose={() => setMenu(null)}
          aria-label={
            menuRow && getRowLabel ? `${labels.rowMenu}: ${getRowLabel(menuRow.original)}` : labels.rowMenu
          }
        >
          {menuItems}
        </PointMenu>
      )}
    </div>
  );
}

/** There the browser's own menu, with "Paste", is more useful. */
function isTextField(target: EventTarget): boolean {
  return (
    (target as Element).closest("input:not([type=checkbox], [type=radio]), textarea, [contenteditable]") !==
    null
  );
}

/** Looks up the selected rows, which takes a walk through all data, only when there are buttons for them. */
function BulkActions<T>({
  state,
  data,
  getRowId,
  getSubRows,
  bulkActions,
}: Required<Pick<DataTableProps<T>, "bulkActions" | "getRowId">> &
  Pick<DataTableProps<T>, "data" | "getSubRows"> & { state: DataTableState }) {
  const byId = useMemo(() => getRowsById(data, getRowId, getSubRows), [data, getRowId, getSubRows]);
  return bulkActions({ ids: state.selected, rows: state.selected.flatMap((id) => byId.get(id) ?? []) });
}
