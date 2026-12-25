import { Component, booleanAttribute, computed, input, model, output } from "@angular/core";
import {
  STATEMENT_LABELS,
  getStatement,
  getStatementColumns,
  type DataTableColumn,
  type DataTableLabels,
  type DataTablePaginationPosition,
  type DataTableSelection,
  type DataTableSize,
  type DataTableState,
  type DataTableVariant,
  type PaginationAlign,
  type StatementLabels,
  type StatementRow,
  type Transaction,
} from "@nexa-ui/core";
import { NexaDataTable } from "../data-table/data-table";
import { optionalNumber } from "../utils/floating";
import { NexaAmount } from "./amount";

/**
 * A bank statement: money in, money out, and the balance after each one. It is a DataTable, with the same
 * options: filters, columns to drag, pin or resize, rows that scroll, and so on.
 *
 *   <nexa-statement-table [transactions]="december" openingBalance="1200" currency="EUR" showSearch showExport />
 */
@Component({
  selector: "nexa-statement-table",
  imports: [NexaAmount, NexaDataTable],
  host: { class: "nexa-statement" },
  template: `
    @if (!hideSummary()) {
      <dl class="nexa-statement__summary">
        @for (one of totals(); track one.label) {
          <div>
            <dt>{{ one.label }}</dt>
            <dd><nexa-amount [value]="one.value" [currency]="currency()" [locale]="locale()" /></dd>
          </div>
        }
      </dl>
    }
    <nexa-data-table
      [ariaLabel]="caption() ? undefined : (ariaLabel() ?? texts().title)"
      [caption]="caption()"
      [data]="statement().rows"
      [columns]="allColumns()"
      [(state)]="state"
      [locale]="locale()"
      [labels]="labels()"
      [variant]="variant()"
      [size]="size()"
      [striped]="striped()"
      [gridLines]="gridLines()"
      [hover]="hover()"
      [maxHeight]="maxHeight()"
      [stickyHeader]="stickyHeader()"
      [scrollBody]="scrollBody()"
      [truncate]="truncate()"
      [sortable]="sortable()"
      [multiSort]="multiSort()"
      [resizable]="resizable()"
      [reorderable]="reorderable()"
      [pinnable]="pinnable()"
      [hideable]="hideable()"
      [groupable]="groupable()"
      [selection]="selection()"
      [isRowSelectable]="isRowSelectable()"
      [getRowLabel]="getRowLabel()"
      [getRowClassName]="getRowClassName()"
      [filterDisplay]="filterDisplay()"
      [virtual]="virtual()"
      [showTotals]="showTotals()"
      [paginationPosition]="paginationPosition()"
      [paginationAlign]="paginationAlign()"
      [pagination]="pagination()"
      [pageSizeOptions]="pageSizeOptions()"
      [columnMenu]="columnMenu()"
      [showSearch]="showSearch()"
      [showColumns]="showColumns()"
      [showDensity]="showDensity()"
      [showExport]="showExport()"
      [exportName]="exportName()"
      [loading]="loading()"
      [error]="error()"
      [clickableRows]="clickableRows()"
      (rowClick)="rowClick.emit($event)"
    />
  `,
})
export class NexaStatementTable {
  readonly transactions = input.required<readonly Transaction[]>();
  /** What was on the account before the first transaction. */
  readonly openingBalance = input.required({ transform: (value: number | string) => optionalNumber(value)! });
  /** Every transaction has to be in this one. */
  readonly currency = input.required<string>();
  /** More columns, after the description. */
  readonly columns = input<ReadonlyArray<DataTableColumn<StatementRow>>>([]);
  /** Leaves out the totals above the table. */
  readonly hideSummary = input(false, { transform: booleanAttribute });
  /** No filter buttons in the header. */
  readonly hideFilters = input(false, { transform: booleanAttribute });
  readonly statementLabels = input<Partial<StatementLabels>>();
  readonly locale = input<string>();

  /** Sorting, filters, page and so on. Supports `[(state)]`. */
  readonly state = model<Partial<DataTableState>>({});
  readonly ariaLabel = input<string>();
  readonly caption = input<string>();
  /** Texts of the table itself. */
  readonly labels = input<Partial<DataTableLabels>>({});
  readonly variant = input<DataTableVariant>();
  readonly size = input<DataTableSize>();
  readonly striped = input(false, { transform: booleanAttribute });
  readonly gridLines = input(false, { transform: booleanAttribute });
  readonly hover = input(true, { transform: booleanAttribute });
  readonly maxHeight = input<number | string>();
  readonly stickyHeader = input(true, { transform: booleanAttribute });
  /** Only the rows scroll. "parent" makes the table as high as the element around it. */
  readonly scrollBody = input<boolean | "parent", unknown>(false, {
    transform: (value) => (value === "parent" ? value : booleanAttribute(value)),
  });
  readonly truncate = input(false, { transform: booleanAttribute });
  readonly sortable = input(true, { transform: booleanAttribute });
  readonly multiSort = input(true, { transform: booleanAttribute });
  readonly resizable = input(false, { transform: booleanAttribute });
  /** Drag headers to another place. */
  readonly reorderable = input(false, { transform: booleanAttribute });
  readonly pinnable = input(false, { transform: booleanAttribute });
  readonly hideable = input(true, { transform: booleanAttribute });
  /** Per day. */
  readonly groupable = input(false, { transform: booleanAttribute });
  readonly selection = input<DataTableSelection>();
  readonly isRowSelectable = input<(row: StatementRow) => boolean>(() => true);
  readonly getRowLabel = input<(row: StatementRow) => string>((row) => row.title);
  readonly getRowClassName = input<(row: StatementRow) => string | undefined>();
  /** Filters behind a button in the header, or always visible below it. */
  readonly filterDisplay = input<"popover" | "row">();
  readonly virtual = input(false, { transform: booleanAttribute });
  /** A footer with all money in and out of the rows that match. */
  readonly showTotals = input(false, { transform: booleanAttribute });
  readonly paginationPosition = input<DataTablePaginationPosition>();
  readonly paginationAlign = input<PaginationAlign>();
  readonly pagination = input(true, { transform: booleanAttribute });
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50, 100]);
  readonly columnMenu = input(false, { transform: booleanAttribute });
  readonly showSearch = input(false, { transform: booleanAttribute });
  readonly showColumns = input(false, { transform: booleanAttribute });
  readonly showDensity = input(false, { transform: booleanAttribute });
  readonly showExport = input(false, { transform: booleanAttribute });
  readonly exportName = input("statement.csv");
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input<string | null>();
  readonly clickableRows = input(false, { transform: booleanAttribute });
  readonly rowClick = output<{ row: StatementRow; event: MouseEvent }>();

  protected readonly texts = computed(() => ({ ...STATEMENT_LABELS, ...this.statementLabels() }));
  protected readonly statement = computed(() =>
    getStatement(this.transactions(), this.openingBalance(), this.currency()),
  );
  protected readonly allColumns = computed(() => {
    const [date, description, ...money] = getStatementColumns(
      this.currency(),
      this.locale(),
      this.statementLabels(),
    );
    const all = [date!, description!, ...this.columns(), ...money];
    return this.hideFilters() ? all.map((one) => ({ ...one, filter: undefined })) : all;
  });
  protected readonly totals = computed(() => {
    const [texts, statement] = [this.texts(), this.statement()];
    return [
      { label: texts.opening, value: statement.opening },
      { label: texts.moneyIn, value: statement.moneyIn },
      { label: texts.moneyOut, value: statement.moneyOut },
      { label: texts.closing, value: statement.closing },
    ];
  });
}
