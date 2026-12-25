import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  Injector,
  type ElementRef,
  type Signal,
  type TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  DATA_TABLE_ICON_PATHS,
  DATA_TABLE_INTERACTIVE,
  DATA_TABLE_LABELS,
  DATA_TABLE_PAGE_SIZES,
  DATA_TABLE_ROW_HEIGHTS,
  attachDataTable,
  createDataTableEngine,
  createPointReference,
  getActiveFilters,
  getAriaSort,
  getCellClassName,
  getColumnAbilities,
  getColumnText,
  getColumnValue,
  getColumnViews,
  getDataTableClassName,
  getDataTableCsv,
  getDefaultRowId,
  getGroupCells,
  getGroupValueText,
  getHeaderGroups,
  getIdsBetween,
  getRowWindow,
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
  selectRows,
  setFilter,
  setPage,
  setPageSize,
  toggleExpanded,
  type AttachedDataTable,
  type DataTableColumn,
  type DataTableColumnView,
  type DataTableEngineRow,
  type DataTableFilterValue,
  type DataTableLabels,
  type DataTableManual,
  type DataTableOptions,
  type DataTablePaginationPosition,
  type DataTableSelection,
  type DataTableSize,
  type DataTableState,
  type DataTableVariant,
  type PaginationAlign,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NexaMenu } from "../menu/menu";
import { NexaPagination } from "../pagination/pagination";
import { NexaProgress } from "../progress/progress";
import { NexaSkeleton } from "../skeleton/skeleton";
import { downloadText } from "../utils/download";
import { optionalNumber } from "../utils/floating";
import {
  NexaDataTableFilter,
  NexaDataTableHead,
  NexaDataTableIcon,
  NexaDataTableToolbar,
  NexaTableBulkActions,
  NexaTableCell,
  NexaTableDetail,
  NexaTableEmpty,
  NexaTableFooter,
  NexaTableHeader,
  NexaTableRowMenu,
  NexaTableToolbar,
  type NexaTableColumnTemplate,
  type DataTableChange,
} from "./data-table-parts";

/** The templates for columns, by column id. */
function byColumn(
  list: Signal<readonly NexaTableColumnTemplate[]>,
): Signal<Map<string, TemplateRef<unknown>>> {
  return computed(() => new Map(list().map((one) => [one.column(), one.template])));
}

/**
 * A table to sort, search, filter, group, select, open, page through and rearrange.
 *
 *   columns: DataTableColumn<Person>[] = [
 *     { id: "name", header: "Name" },
 *     { id: "age", header: "Age", align: "end", filter: "number" },
 *   ];
 *
 *   <nexa-data-table ariaLabel="People" [columns]="columns" [data]="people" showSearch>
 *     <ng-template nexaTableCell="name" let-row><strong>{{ row.name }}</strong></ng-template>
 *   </nexa-data-table>
 *
 * Everything the user changes is in one object, `[(state)]`. Give it the parts
 * you want to start with; it holds all of them after the first change.
 */
@Component({
  selector: "nexa-data-table",
  exportAs: "nexaDataTable",
  imports: [
    NgTemplateOutlet,
    NexaButton,
    NexaCheckbox,
    NexaMenu,
    NexaPagination,
    NexaProgress,
    NexaSkeleton,
    NexaDataTableFilter,
    NexaDataTableHead,
    NexaDataTableIcon,
    NexaDataTableToolbar,
  ],
  host: { "[class]": "className()", "[attr.aria-busy]": "loading() || null" },
  template: `
    <ng-template #toggleButton let-id let-open="open">
      <button
        type="button"
        class="nexa-data-table__icon-button nexa-data-table__toggle"
        [attr.aria-expanded]="open"
        [attr.aria-label]="open ? texts().collapseRow : texts().expandRow"
        (click)="toggle(id)"
      >
        <svg nexaDataTableIcon [d]="chevron" />
      </button>
    </ng-template>

    <ng-template #pager>
      <div class="nexa-data-table__footer">
        <nexa-pagination
          size="sm"
          showRange
          [align]="options().paginationAlign"
          [total]="result().total"
          [page]="result().page"
          [pageSize]="current().pageSize"
          [pageSizeOptions]="pageSizeOptions()"
          [labels]="texts().pagination ?? {}"
          (pageSizeChange)="setPageSize($event)"
          (pageChange)="setPage($event)"
        />
      </div>
    </ng-template>

    <nexa-data-table-toolbar
      [columns]="columns()"
      [state]="current()"
      [options]="options()"
      [labels]="texts()"
      [template]="toolbarTemplate()?.template"
      (changed)="change($event)"
      (exportCsv)="exportCsv()"
    />
    @if (selectable() && (!single() || bulkTemplate()) && current().selected.length > 0) {
      <div class="nexa-data-table__bulk">
        <span class="nexa-data-table__count">{{ texts().selected(current().selected.length) }}</span>
        @if (canSelectAll()) {
          <button nexaButton size="sm" variant="ghost" (click)="select(matchingIds(), true)">
            {{ texts().selectAllMatching(matchingIds().length) }}
          </button>
        }
        <button nexaButton size="sm" variant="ghost" (click)="clearSelection()">
          {{ texts().clearSelection }}
        </button>
        <span class="nexa-data-table__spacer"></span>
        @if (bulkTemplate(); as bulk) {
          <ng-container
            [ngTemplateOutlet]="bulk.template"
            [ngTemplateOutletContext]="{ $implicit: selectedRows(), ids: current().selected }"
          />
        }
      </div>
    }
    @if (pagerAt("top")) {
      <ng-container [ngTemplateOutlet]="pager" />
    }
    <div class="nexa-data-table__frame">
      @if (loading() && rows().length > 0) {
        <div class="nexa-data-table__progress"><nexa-progress size="sm" [ariaLabel]="texts().loading" /></div>
      }
      <div
        #scroller
        class="nexa-data-table__scroller"
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [style.max-height]="cssMaxHeight()"
      >
        <table
          class="nexa-data-table__table"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-rowcount]="options().virtual ? rows().length + 1 : null"
          [style.width]="tableWidth()"
        >
          @if (caption()) {
            <caption class="nexa-data-table__caption">
              {{
                caption()
              }}
            </caption>
          }
          <colgroup>
            @for (view of views(); track view.id) {
              <col [style.width.px]="view.width ?? null" />
            }
          </colgroup>
          <thead class="nexa-data-table__header">
            @if (headerGroups().length > 0) {
              <tr>
                @for (group of headerGroups(); track group.key) {
                  @if (group.label === undefined) {
                    <td class="nexa-data-table__head" [attr.colspan]="group.span"></td>
                  } @else {
                    <th
                      scope="colgroup"
                      class="nexa-data-table__head nexa-data-table__head-group"
                      [attr.colspan]="group.span"
                    >
                      {{ group.label }}
                    </th>
                  }
                }
              </tr>
            }
            <tr>
              @for (view of views(); track view.id) {
                <th
                  scope="col"
                  [class]="cellClass(view, 'head')"
                  [style]="view.style"
                  [attr.aria-sort]="ariaSort(view.id)"
                  [attr.data-column]="view.id"
                  [attr.data-control]="view.column ? null : ''"
                  [attr.data-pin]="view.pin"
                  [attr.data-reorder]="canReorder(view) ? '' : null"
                >
                  @if (view.column) {
                    <nexa-data-table-head
                      [view]="view"
                      [views]="views()"
                      [columns]="columns()"
                      [data]="data()"
                      [state]="current()"
                      [options]="options()"
                      [labels]="texts()"
                      [locale]="locale()"
                      [tree]="tree()"
                      [titleTemplate]="headerTemplates().get(view.id)"
                      (changed)="change($event)"
                    />
                  } @else if (view.kind === "select" && !single()) {
                    <nexa-checkbox
                      [size]="checkboxSize()"
                      [ariaLabel]="texts().selectPage"
                      [checked]="selectionOf(pageIds())"
                      [disabled]="pageIds().length === 0"
                      (checkedChange)="select(pageIds(), $event === true)"
                    />
                  } @else {
                    <span class="nexa-data-table__sr-only">{{
                      view.kind === "select" ? texts().selectRow : texts().details
                    }}</span>
                  }
                </th>
              }
            </tr>
            @if (filterRow()) {
              <tr class="nexa-data-table__filter-row">
                @for (view of views(); track view.id) {
                  <td [class]="cellClass(view, 'head')" [style]="view.style">
                    @if (view.column?.filter) {
                      <nexa-data-table-filter
                        compact
                        [column]="view.column!"
                        [value]="current().filters[view.id]"
                        [data]="data()"
                        [labels]="texts()"
                        [locale]="locale()"
                        (changed)="filter(view.id, $event)"
                      />
                    }
                  </td>
                }
              </tr>
            }
          </thead>
          <tbody class="nexa-data-table__body">
            @if (error()) {
              <tr>
                <td [attr.colspan]="views().length">
                  <div class="nexa-data-table__message nexa-data-table__message--error" role="alert">
                    {{ error() }}
                  </div>
                </td>
              </tr>
            } @else if (rows().length > 0) {
              @if (window().start > 0) {
                <tr class="nexa-data-table__spacer-row" aria-hidden="true">
                  <td [attr.colspan]="views().length" [style.height.px]="window().start * rowHeight()"></td>
                </tr>
              }
              @for (row of shownRows(); track row.id) {
                @if (row.group) {
                  <tr
                    class="nexa-data-table__row nexa-data-table__row--group"
                    [style.height.px]="options().virtual ? rowHeight() : null"
                    [attr.aria-rowindex]="options().virtual ? window().start + $index + 2 : null"
                  >
                    @for (cell of groupCells(row); track cell.view.id) {
                      <td [attr.colspan]="cell.span" [class]="cell.className" [style]="cell.view.style">
                        @if (cell.label) {
                          <span class="nexa-data-table__lead" [style.--_depth]="row.depth">
                            <ng-container
                              [ngTemplateOutlet]="toggleButton"
                              [ngTemplateOutletContext]="{ $implicit: row.id, open: row.expanded }"
                            />
                            <span class="nexa-data-table__lead-text">{{ groupText(row) }}</span>
                          </span>
                        } @else if (cell.view.kind === "select") {
                          @if (!single()) {
                            <nexa-checkbox
                              [size]="checkboxSize()"
                              [ariaLabel]="texts().selectGroup + ': ' + groupText(row)"
                              [checked]="selectionOf(selectableIds(row))"
                              [disabled]="selectableIds(row).length === 0"
                              (checkedChange)="selectRow(row, $event === true)"
                            />
                          }
                        } @else {
                          {{ cell.text }}
                        }
                      </td>
                    }
                  </tr>
                } @else {
                  <tr
                    [class]="rowClass(row)"
                    [style.height.px]="options().virtual ? rowHeight() : null"
                    [attr.aria-rowindex]="options().virtual ? window().start + $index + 2 : null"
                    [attr.data-odd]="(firstIndex() + window().start + $index) % 2 === 1 ? '' : null"
                    [attr.data-selected]="selected().has(row.id) ? '' : null"
                    [attr.data-clickable]="clickableRows() ? '' : null"
                    [attr.data-menu-open]="menuRowId() === row.id ? '' : null"
                    (contextmenu)="onRowMenu($event, row)"
                    (click)="onRowClick($event, row.original)"
                  >
                    @for (view of views(); track view.id) {
                      <td [class]="cellClass(view)" [style]="view.style">
                        @if (view.kind === "select") {
                          <!-- The click comes before the change, so Shift is known by then. -->
                          <span (click)="onCheckboxClick($event)">
                            <nexa-checkbox
                              [size]="checkboxSize()"
                              [ariaLabel]="rowLabel(row)"
                              [checked]="selected().has(row.id)"
                              [disabled]="!isRowSelectable()(row.original)"
                              (checkedChange)="selectRow(row, $event === true)"
                            />
                          </span>
                        } @else if (view.kind === "expand") {
                          @if (hasDetail()(row.original)) {
                            <ng-container
                              [ngTemplateOutlet]="toggleButton"
                              [ngTemplateOutletContext]="{ $implicit: row.id, open: isOpen(row.id) }"
                            />
                          }
                        } @else if (view.id === firstData() && (tree() || row.depth > 0)) {
                          <span class="nexa-data-table__lead" [style.--_depth]="row.depth">
                            @if (row.hasChildren) {
                              <ng-container
                                [ngTemplateOutlet]="toggleButton"
                                [ngTemplateOutletContext]="{ $implicit: row.id, open: row.expanded }"
                              />
                            } @else if (tree()) {
                              <span class="nexa-data-table__lead-space"></span>
                            }
                            <span class="nexa-data-table__lead-text">
                              <ng-container
                                [ngTemplateOutlet]="cell"
                                [ngTemplateOutletContext]="{ row: row.original, column: view.column }"
                              />
                            </span>
                          </span>
                        } @else {
                          <ng-container
                            [ngTemplateOutlet]="cell"
                            [ngTemplateOutletContext]="{ row: row.original, column: view.column }"
                          />
                        }
                      </td>
                    }
                  </tr>
                  @if (detailTemplate(); as detail) {
                    @if (isOpen(row.id) && hasDetail()(row.original)) {
                      <tr class="nexa-data-table__detail">
                        <td class="nexa-data-table__cell" [attr.colspan]="views().length">
                          <div class="nexa-data-table__detail-content">
                            <ng-container
                              [ngTemplateOutlet]="detail.template"
                              [ngTemplateOutletContext]="{ $implicit: row.original }"
                            />
                          </div>
                        </td>
                      </tr>
                    }
                  }
                }
              }
              @if (window().end < rows().length) {
                <tr class="nexa-data-table__spacer-row" aria-hidden="true">
                  <td
                    [attr.colspan]="views().length"
                    [style.height.px]="(rows().length - window().end) * rowHeight()"
                  ></td>
                </tr>
              }
            } @else if (loading()) {
              @for (line of skeletonRows(); track line) {
                <tr>
                  @for (view of views(); track view.id) {
                    <td [class]="cellClass(view)" [style]="view.style"><nexa-skeleton /></td>
                  }
                </tr>
              }
            } @else {
              <tr>
                <td [attr.colspan]="views().length">
                  <div class="nexa-data-table__message">
                    @if (filtering()) {
                      {{ texts().noResults }}
                    } @else if (emptyTemplate(); as empty) {
                      <ng-container [ngTemplateOutlet]="empty.template" />
                    } @else {
                      {{ texts().empty }}
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
          @if (hasFooter()) {
            <tfoot class="nexa-data-table__totals">
              <tr>
                @for (view of views(); track view.id) {
                  <td [class]="cellClass(view)" [style]="view.style">
                    @if (footerTemplates().get(view.id); as footer) {
                      <ng-container
                        [ngTemplateOutlet]="footer"
                        [ngTemplateOutletContext]="{ $implicit: matchingRows() }"
                      />
                    } @else {
                      {{ totals().get(view.id) }}
                    }
                  </td>
                }
              </tr>
            </tfoot>
          }
        </table>
      </div>
    </div>
    <span class="nexa-data-table__sr-only" role="status">{{ statusText() }}</span>
    @if (pagerAt("bottom")) {
      <ng-container [ngTemplateOutlet]="pager" />
    }

    @if (rowMenuTemplate(); as items) {
      <nexa-menu #rowMenu size="sm" [ariaLabel]="menuLabel()">
        @if (menuRow(); as row) {
          <ng-container
            [ngTemplateOutlet]="items.template"
            [ngTemplateOutletContext]="{ $implicit: row.original }"
            [ngTemplateOutletInjector]="menuInjector"
          />
        }
      </nexa-menu>
    }

    <ng-template #cell let-row="row" let-column="column">
      @if (cellTemplates().get(column.id); as custom) {
        @if (column.actions) {
          <div class="nexa-data-table__actions">
            <ng-container [ngTemplateOutlet]="custom" [ngTemplateOutletContext]="{ $implicit: row }" />
          </div>
        } @else {
          <ng-container
            [ngTemplateOutlet]="custom"
            [ngTemplateOutletContext]="{ $implicit: row, value: valueOf(column, row) }"
          />
        }
      } @else {
        {{ textOf(column, row) }}
      }
    </ng-template>
  `,
})
export class NexaDataTable<T> {
  readonly columns = input.required<ReadonlyArray<DataTableColumn<T>>>();
  readonly data = input.required<readonly T[]>();
  /** Unique id of a row. Default: its `id`, or else its place in the list. */
  readonly getRowId = input<(row: T, index: number) => string>(getDefaultRowId);
  /** What the user can change, or some parts of it. Supports `[(state)]`. */
  readonly state = model<Partial<DataTableState>>({});

  /** Name of the table for screen readers. Not needed with a `caption`. */
  readonly ariaLabel = input<string>();
  /** Visible title above the table. */
  readonly caption = input<string>();
  readonly variant = input<DataTableVariant>();
  readonly size = input<DataTableSize>();
  readonly striped = input(false, { transform: booleanAttribute });
  readonly gridLines = input(false, { transform: booleanAttribute });
  readonly hover = input(true, { transform: booleanAttribute });
  readonly stickyHeader = input(true, { transform: booleanAttribute });
  /**
   * Only the rows scroll: the toolbar, header, totals and pagination stay in view. `true` makes the table at
   * most as high as the window, "parent" at most as high as the element around it, which needs a height.
   */
  readonly scrollBody = input<boolean | "parent", unknown>(false, {
    transform: (value) => (value === "parent" ? value : booleanAttribute(value)),
  });
  /** Cut long text off with "…" instead of wrapping. */
  readonly truncate = input(false, { transform: booleanAttribute });
  /** Height at which the table starts to scroll, such as 400 or "60vh". */
  readonly maxHeight = input<number | string>();

  readonly sortable = input(true, { transform: booleanAttribute });
  /** Shift+click sorts on another column as well. */
  readonly multiSort = input(true, { transform: booleanAttribute });
  readonly resizable = input(false, { transform: booleanAttribute });
  readonly reorderable = input(false, { transform: booleanAttribute });
  readonly pinnable = input(false, { transform: booleanAttribute });
  readonly hideable = input(true, { transform: booleanAttribute });
  readonly groupable = input(false, { transform: booleanAttribute });
  /** A menu in every header with all that can be done with the column. */
  readonly columnMenu = input(false, { transform: booleanAttribute });
  readonly selection = input<DataTableSelection>();
  readonly pagination = input(true, { transform: booleanAttribute });
  /** Above the rows, below them, or both. */
  readonly paginationPosition = input<DataTablePaginationPosition>();
  /** "split" puts the rows per page at the start and the page buttons at the end. */
  readonly paginationAlign = input<PaginationAlign>();
  readonly pageSizeOptions = input<readonly number[]>(DATA_TABLE_PAGE_SIZES);
  /** Filters behind a button in the header, or always visible below it. */
  readonly filterDisplay = input<"popover" | "row" | "none">();
  /** Draw only the rows in view. Its rows always scroll, as with `scrollBody`; doesn't work with `nexaTableDetail`. */
  readonly virtual = input(false, { transform: booleanAttribute });
  readonly showTotals = input(false, { transform: booleanAttribute });
  readonly showSearch = input(false, { transform: booleanAttribute });
  readonly showColumns = input(false, { transform: booleanAttribute });
  readonly showDensity = input(false, { transform: booleanAttribute });
  readonly showExport = input(false, { transform: booleanAttribute });
  /** Name of the CSV file. */
  readonly exportName = input("table.csv");

  /** Children of a row, which makes the table a tree. */
  readonly getSubRows = input<(row: T) => readonly T[] | undefined>();
  /** Which rows have something to show in `nexaTableDetail`. */
  readonly hasDetail = input<(row: T) => boolean>(() => true);
  readonly isRowSelectable = input<(row: T) => boolean>(() => true);
  /** Accessible name of a row's checkbox. */
  readonly getRowLabel = input<(row: T) => string>();
  readonly getRowClassName = input<(row: T) => string | undefined>();
  /** Shows that rows can be clicked; listen with `(rowClick)`. */
  readonly clickableRows = input(false, { transform: booleanAttribute });

  /** What the server does: `true`, or some of "sort", "filter" and "page". */
  readonly manual = input<DataTableManual, DataTableManual | "">(false, {
    // "" is what the bare attribute gives: <nexa-data-table manual>.
    transform: (value) => (value === "" ? true : value),
  });
  /** Number of rows on the server, when it does the paging. */
  readonly rowCount = input(undefined, { transform: optionalNumber });
  readonly loading = input(false, { transform: booleanAttribute });
  /** Shown in place of the rows. */
  readonly error = input<string | null>();
  /** Texts, for translation. */
  readonly labels = input<Partial<DataTableLabels>>({});
  /** For the dates in filters, e.g. "nl-NL". */
  readonly locale = input<string>();

  /** A click on a row, not on a button or link in it. For the mouse only: also give the row a link or button. */
  readonly rowClick = output<{ row: T; event: MouseEvent }>();

  private readonly cells = contentChildren(NexaTableCell);
  protected readonly cellTemplates = byColumn(this.cells);
  private readonly headers = contentChildren(NexaTableHeader);
  protected readonly headerTemplates = byColumn(this.headers);
  private readonly footers = contentChildren(NexaTableFooter);
  protected readonly footerTemplates = byColumn(this.footers);
  protected readonly detailTemplate = contentChild(NexaTableDetail);
  protected readonly toolbarTemplate = contentChild(NexaTableToolbar);
  protected readonly bulkTemplate = contentChild(NexaTableBulkActions);
  protected readonly rowMenuTemplate = contentChild(NexaTableRowMenu);
  protected readonly emptyTemplate = contentChild(NexaTableEmpty);

  protected readonly chevron = DATA_TABLE_ICON_PATHS.chevron;
  protected readonly cellClass = getCellClassName;
  protected readonly textOf = getColumnText;
  protected readonly valueOf = getColumnValue;

  protected readonly options = computed(() =>
    resolveDataTableOptions({
      variant: this.variant(),
      size: this.size(),
      striped: this.striped(),
      gridLines: this.gridLines(),
      hover: this.hover(),
      stickyHeader: this.stickyHeader(),
      // Without a height to scroll in, `virtual` would draw every row after all.
      scrollBody:
        this.scrollBody() || (this.virtual() && !this.detailTemplate() && this.maxHeight() === undefined),
      truncate: this.truncate(),
      sortable: this.sortable(),
      multiSort: this.multiSort(),
      resizable: this.resizable(),
      reorderable: this.reorderable(),
      pinnable: this.pinnable(),
      hideable: this.hideable(),
      groupable: this.groupable(),
      columnMenu: this.columnMenu(),
      selection: this.selection(),
      pagination: this.pagination(),
      paginationPosition: this.paginationPosition(),
      paginationAlign: this.paginationAlign(),
      filterDisplay: this.filterDisplay(),
      // Opened content has any height, and `virtual` needs to know heights beforehand.
      virtual: this.virtual() && !this.detailTemplate(),
      showTotals: this.showTotals(),
      showSearch: this.showSearch(),
      showColumns: this.showColumns(),
      showDensity: this.showDensity(),
      showExport: this.showExport(),
    } satisfies DataTableOptions),
  );
  protected readonly texts = computed<DataTableLabels>(() => ({ ...DATA_TABLE_LABELS, ...this.labels() }));
  protected readonly current = computed(() => resolveDataTableState(this.state()));
  protected readonly className = computed(() => getDataTableClassName(this.options(), this.current()));
  protected readonly cssMaxHeight = computed(() => {
    const height = this.maxHeight();
    return typeof height === "number" || /^\d+$/.test(height ?? "") ? `${height}px` : (height ?? null);
  });

  private readonly engine = createDataTableEngine<T>();
  protected readonly result = computed(() =>
    this.engine.compute({
      data: this.data(),
      columns: this.columns(),
      state: this.current(),
      getRowId: this.getRowId(),
      getSubRows: this.getSubRows(),
      pagination: this.pagination(),
      manual: this.manual(),
      rowCount: this.rowCount(),
    }),
  );
  protected readonly rows = computed(() => this.result().rows);

  protected readonly tree = computed(() => this.getSubRows() !== undefined);
  protected readonly selectable = computed(() => this.options().selection !== "none");
  protected readonly single = computed(() => this.options().selection === "single");
  protected readonly views = computed(() =>
    getColumnViews(this.columns(), this.current(), {
      select: this.selectable(),
      expand: !!this.detailTemplate(),
      tree: this.tree(),
    }),
  );
  protected readonly firstData = computed(() => this.views().find((view) => view.kind === "data")?.id);
  protected readonly headerGroups = computed(() => getHeaderGroups(this.views()));
  protected readonly filterRow = computed(
    () => this.options().filterDisplay === "row" && this.views().some((view) => view.column?.filter),
  );
  protected readonly tableWidth = computed(() => getTableWidth(this.views(), this.current()) ?? null);
  protected readonly checkboxSize = computed(() =>
    (this.current().density ?? this.options().size) === "sm" ? "sm" : "md",
  );

  protected readonly selected = computed(() => new Set(this.current().selected));
  protected readonly pageIds = computed(() => [
    ...new Set(this.rows().flatMap((row) => this.selectableIds(row))),
  ]);
  protected readonly matchingRows = computed(() => this.result().matching.map((record) => record.original));
  protected readonly matchingIds = computed(() => {
    const selectable = this.isRowSelectable();
    return this.result()
      .matching.filter(({ original }) => selectable(original))
      .map(({ id }) => id);
  });
  protected readonly canSelectAll = computed(
    () =>
      !this.single() &&
      !isManual(this.manual(), "page") &&
      this.matchingIds().some((id) => !this.selected().has(id)),
  );
  private readonly rowsById = computed(() => getRowsById(this.data(), this.getRowId(), this.getSubRows()));
  protected readonly selectedRows = computed(() =>
    this.current().selected.flatMap((id) => this.rowsById().get(id) ?? []),
  );

  protected readonly filtering = computed(
    () => this.current().search.trim() !== "" || getActiveFilters(this.current()).length > 0,
  );
  protected readonly statusText = computed(() => {
    if (this.loading()) return this.texts().loading;
    if (!this.filtering()) return "";
    const { total, matching } = this.result();
    return this.texts().results(isManual(this.manual(), "page") ? total : matching.length);
  });
  protected readonly skeletonRows = computed(() =>
    Array.from({ length: Math.min(this.current().pageSize, 10) }, (_, index) => index),
  );

  protected readonly totals = computed(() => {
    const totals = new Map<string, string>();
    if (this.options().showTotals)
      for (const { id, column } of this.views())
        if (column?.aggregate) totals.set(id, getTotalText(column, this.result()));
    return totals;
  });
  protected readonly hasFooter = computed(
    () =>
      this.result().matching.length > 0 &&
      this.views().some(({ id }) => this.footerTemplates().has(id) || this.totals().has(id)),
  );

  private readonly viewport = signal({ scrollTop: 0, height: 0 });
  protected readonly rowHeight = computed(
    () => DATA_TABLE_ROW_HEIGHTS[this.current().density ?? this.options().size],
  );
  /** The rows to draw: all of them, unless `virtual`. */
  protected readonly window = computed(
    () =>
      this.options().virtual
        ? getRowWindow(this.viewport(), this.rowHeight(), this.rows().length)
        : { start: 0, end: this.rows().length },
    { equal: (a, b) => a.start === b.start && a.end === b.end },
  );
  protected readonly shownRows = computed(() => this.rows().slice(this.window().start, this.window().end));
  /** Place of the first row in the whole list, so stripes go on from page to page. */
  protected readonly firstIndex = computed(() =>
    this.pagination() && !isManual(this.manual(), "page")
      ? (this.result().page - 1) * this.current().pageSize
      : 0,
  );

  /** The right-click menu, and the row it is for. */
  private readonly rowMenu = viewChild<NexaMenu>("rowMenu");
  private readonly menuFor = signal<{ id: string; element: HTMLElement } | null>(null);
  protected readonly menuRow = computed(() => {
    const id = this.menuFor()?.id;
    return this.rows().find((row) => row.id === id && !row.group);
  });
  protected readonly menuRowId = computed(() => (this.rowMenu()?.open() ? this.menuFor()?.id : undefined));
  protected readonly menuLabel = computed(() => {
    const row = this.menuRow();
    const name = row && this.getRowLabel()?.(row.original);
    return name === undefined ? this.texts().rowMenu : `${this.texts().rowMenu}: ${name}`;
  });
  /** The items are written outside the menu, so this is how they find it. */
  protected readonly menuInjector = Injector.create({
    parent: inject(Injector),
    providers: [{ provide: NexaMenu, useFactory: () => this.rowMenu() }],
  });

  private readonly document = inject(DOCUMENT);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>("scroller");
  private attached: AttachedDataTable | null = null;
  /** The row clicked last; Shift+click selects from there. */
  private anchor: string | null = null;
  private shift = false;

  constructor() {
    // The mouse, scrolling and measuring: see attachDataTable.
    afterRenderEffect((onCleanup) => {
      const scroller = this.scroller().nativeElement;
      untracked(() => {
        const attached = attachDataTable(scroller, {
          isRtl: () => this.document.defaultView?.getComputedStyle(scroller).direction === "rtl",
          onResize: (id, width, measured) => {
            const column = this.columns().find((one) => one.id === id);
            if (column) this.change((state) => resizeColumn(state, column, width, measured));
          },
          onResizeReset: (id) => this.change((state) => resetColumnWidth(state, id)),
          onMove: (id, target, place) =>
            this.change((state) => moveColumn(state, this.columns(), id, target, place)),
          onViewport: (viewport) => {
            if (this.options().virtual) this.viewport.set(viewport);
          },
        });
        this.attached = attached;
        onCleanup(() => attached.detach());
      });
    });
    // Measure again when anything that has a width may have changed.
    afterRenderEffect(() => {
      this.views();
      this.rows();
      this.options();
      this.texts();
      this.attached?.update();
    });
    // Another page, another order or scrolling far away can take the row of the open menu out of the page.
    afterRenderEffect(() => {
      this.shownRows();
      if (untracked(this.menuFor)?.element.isConnected === false) untracked(this.rowMenu)?.close();
    });
    // Start a new page, search or order at the top.
    const top = computed(
      () => {
        const { search, sort, filters } = this.current();
        return [this.result().page, search, sort, filters] as const;
      },
      { equal: (a, b) => a.every((one, i) => one === b[i]) },
    );
    afterRenderEffect(() => {
      top();
      this.scroller().nativeElement.scrollTop = 0;
    });
  }

  /** Changes the state, for your own buttons: `table.change((state) => setSearch(state, "x"))`. */
  change(update: DataTableChange): void {
    const state = this.current();
    this.state.set(update({ ...state, page: this.result().page }));
  }

  /** Saves every matching row as a CSV file. */
  exportCsv(): void {
    const columns = this.views().flatMap((view) => view.column ?? []);
    downloadText(this.document, getDataTableCsv(columns, this.matchingRows()), this.exportName());
  }

  protected setPage(page: number): void {
    this.change((state) => setPage(state, page));
  }
  protected setPageSize(size: number): void {
    this.change((state) => setPageSize(state, size));
  }
  protected filter(id: string, value: DataTableFilterValue | undefined): void {
    this.change((state) => setFilter(state, id, value));
  }

  protected selectableIds(row: DataTableEngineRow<T>): string[] {
    return getSelectableIds(row, this.isRowSelectable());
  }
  protected selectionOf(ids: readonly string[]) {
    return getSelectionState(ids, this.selected());
  }
  protected select(ids: readonly string[], checked: boolean): void {
    this.change((state) => selectRows(state, ids, checked, this.single()));
  }
  protected clearSelection(): void {
    this.change((state) => ({ ...state, selected: [] }));
  }
  protected selectRow(row: DataTableEngineRow<T>, checked: boolean): void {
    const selectable = this.isRowSelectable();
    const range = this.shift && !row.group && !this.single();
    const order = this.rows().filter((one) => !one.group && selectable(one.original));
    const ids = range
      ? getIdsBetween(
          order.map((one) => one.id),
          this.anchor,
          row.id,
        )
      : this.selectableIds(row);
    this.anchor = row.id;
    this.shift = false;
    this.select(ids, checked);
  }

  // Not inline in the template: Angular cancels the click when that gives `false`.
  protected onCheckboxClick(event: MouseEvent): void {
    this.shift = event.shiftKey;
  }

  protected isOpen(id: string): boolean {
    const { expanded } = this.current();
    return expanded === "all" || expanded.includes(id);
  }
  protected toggle(id: string): void {
    const open = [...this.result().matching, ...this.rows()].map((one) => one.id);
    this.change((state) => toggleExpanded(state, id, open));
  }

  protected onRowClick(event: MouseEvent, row: T): void {
    if ((event.target as Element).closest(DATA_TABLE_INTERACTIVE)) return;
    this.rowClick.emit({ row, event });
  }

  protected onRowMenu(event: MouseEvent, row: DataTableEngineRow<T>): void {
    const menu = this.rowMenu();
    if (!menu || event.defaultPrevented) return;
    // There the browser's own menu, with "Paste", is more useful.
    const field = "input:not([type=checkbox], [type=radio]), textarea, [contenteditable]";
    if ((event.target as Element).closest(field)) return;
    event.preventDefault();
    const element = event.currentTarget as HTMLElement;
    this.menuFor.set({ id: row.id, element });
    // From the keyboard there is no pointer: browsers report button 0 instead of 2.
    menu.show(
      event.button === 2 ? "none" : "first",
      createPointReference(event.clientX, event.clientY, element),
    );
  }

  protected pagerAt(place: "top" | "bottom"): boolean {
    const { pagination, paginationPosition } = this.options();
    return pagination && !this.error() && (paginationPosition === place || paginationPosition === "both");
  }
  protected canReorder(view: DataTableColumnView<T>): boolean {
    return !!view.column && getColumnAbilities(view.column, this.options()).reorder;
  }
  protected ariaSort(id: string): string | null {
    return getAriaSort(this.current(), id) ?? null;
  }
  protected rowClass(row: DataTableEngineRow<T>): string {
    return `nexa-data-table__row ${this.getRowClassName()?.(row.original) ?? ""}`.trim();
  }
  protected rowLabel(row: DataTableEngineRow<T>): string {
    const name = this.getRowLabel()?.(row.original);
    return name === undefined ? this.texts().selectRow : `${this.texts().selectRow}: ${name}`;
  }
  protected groupText(row: DataTableEngineRow<T>): string {
    const { header, value } = getGroupValueText(this.columns(), row);
    const labels = this.texts();
    return labels.group(header, value || labels.emptyValue, row.group?.leaves.length ?? 0);
  }
  protected groupCells(row: DataTableEngineRow<T>) {
    return getGroupCells(this.views(), row).map((cell) => ({
      ...cell,
      // The name of the group starts at the start, however its column is aligned.
      className: getCellClassName(cell.label ? { ...cell.view, column: undefined } : cell.view),
    }));
  }
}

/** The table and all its templates, for one `imports` entry. */
export const NEXA_DATA_TABLE = [
  NexaDataTable,
  NexaTableCell,
  NexaTableHeader,
  NexaTableFooter,
  NexaTableDetail,
  NexaTableToolbar,
  NexaTableBulkActions,
  NexaTableRowMenu,
  NexaTableEmpty,
] as const;
