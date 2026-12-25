import {
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
} from "@angular/core";
import {
  COMMAND_SEARCH_ICON_PATH,
  FILTER_BAR_ADD_ICON_PATH,
  FILTER_BAR_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  MEGA_MENU_ICON_PATH,
  applyFilterView,
  clearFilters,
  getActiveFilterView,
  getFilterBarClassName,
  getFilterBarItems,
  getFilterColumns,
  getFilterText,
  isFilterEmpty,
  resolveDataTableState,
  setFilter,
  setSearch,
  type DataTableColumn,
  type DataTableFilterValue,
  type DataTableState,
  type FilterBarLabels,
  type FilterBarOptions,
  type FilterBarView,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaDataTableFilter } from "../data-table/data-table-parts";
import { NexaInput } from "../input/input";
import { NEXA_MENU } from "../menu/menu";
import { NexaPopover, NexaPopoverTrigger } from "../popover/popover";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { NexaSurface } from "../utils/surface";

/**
 * Search and filters above a list. It has the same columns and state as a data table.
 *
 *   <nexa-filter-bar [columns]="columns" [data]="rows" [(state)]="state" />
 *   <nexa-data-table [columns]="columns" [data]="rows" [(state)]="state" />
 *
 * For another kind of list, `filterRows(rows, columns, state)` gives what is left. Its content goes at the end.
 */
@Component({
  selector: "nexa-filter-bar",
  imports: [
    NexaButton,
    NexaDataTableFilter,
    NexaInput,
    NexaPathIcon,
    NexaPopover,
    NexaPopoverTrigger,
    ...NEXA_MENU,
  ],
  host: { role: "search", "[class]": "className()", "[attr.aria-label]": "texts().bar" },
  template: `
    @if (views().length) {
      <div class="nexa-filter-bar__views" role="group" [attr.aria-label]="texts().views">
        @for (view of views(); track view.value) {
          <button
            type="button"
            class="nexa-filter-bar__view"
            [attr.aria-pressed]="view.value === activeView()"
            (click)="applyView(view)"
          >
            {{ view.label }}
          </button>
        }
      </div>
    }
    <div class="nexa-filter-bar__row">
      @if (search()) {
        <nexa-input
          class="nexa-filter-bar__search"
          type="search"
          clearable
          [size]="size()"
          [ariaLabel]="texts().search"
          [placeholder]="texts().search"
          [clearLabel]="texts().clearSearch"
          [value]="current().search"
          (valueChange)="setSearch($event)"
        >
          <span nexaPrefix style="display: inline-flex; width: 1em; height: 1em">
            <svg nexaPathIcon [d]="searchPath" />
          </span>
        </nexa-input>
      }
      @for (one of shown(); track one.column.id) {
        <span class="nexa-filter-bar__filter" [attr.data-active]="one.text ? '' : null">
          <button type="button" class="nexa-filter-bar__edit" [nexaPopoverTrigger]="panel">
            <span>{{ one.text ? texts().active(one.column.header, one.text) : one.column.header }}</span>
            <svg nexaPathIcon [d]="chevronPath" />
          </button>
          @if (one.text || !pinned().includes(one.column.id)) {
            <button
              type="button"
              class="nexa-filter-bar__remove"
              [attr.aria-label]="texts().removeFilter(one.column.header)"
              (click)="remove(one.column.id)"
            >
              <svg nexaPathIcon [d]="removePath" />
            </button>
          }
          <nexa-popover
            #panel
            size="sm"
            placement="bottom-start"
            [ariaLabel]="texts().filter(one.column.header)"
            [open]="openFilter() === one.column.id"
            (openChange)="$event ? openFilter.set(one.column.id) : close(one.column.id)"
          >
            <div class="nexa-filter-bar__panel nexa-data-table__filter">
              <nexa-data-table-filter
                [column]="one.column"
                [value]="one.value"
                [data]="data()"
                [labels]="texts()"
                [locale]="locale()"
                (changed)="change(one.column.id, $event)"
              />
              <button
                nexaButton
                size="sm"
                variant="ghost"
                [disabled]="!one.text"
                (click)="change(one.column.id, undefined)"
              >
                {{ texts().clearFilter }}
              </button>
            </div>
          </nexa-popover>
        </span>
      }
      @if (canAdd()) {
        <button type="button" class="nexa-filter-bar__add" [nexaMenuTrigger]="add">
          <svg nexaPathIcon [d]="addPath" />{{ texts().addFilter }}
        </button>
      }
      <nexa-menu #add [ariaLabel]="texts().addFilter">
        @for (column of items().others; track column.id) {
          <button nexaMenuItem (click)="show(column.id)">{{ column.header }}</button>
        }
      </nexa-menu>
      @if (canClear()) {
        <button type="button" class="nexa-filter-bar__clear" (click)="clear()">
          {{ texts().clearFilters }}
        </button>
      }
      @if (count() !== undefined) {
        <span class="nexa-filter-bar__count" role="status">{{ texts().results(count()!) }}</span>
      }
      <div class="nexa-filter-bar__end"><ng-content /></div>
    </div>
  `,
})
export class NexaFilterBar<T> extends NexaSurface {
  /** The columns of your data table, or a list like it. Those with a `filter` are in the bar. */
  readonly columns = input.required<ReadonlyArray<DataTableColumn<T>>>();
  /** All rows: a "select" filter without options of its own takes them from here. */
  readonly data = input<readonly T[]>([]);
  /** The same as that of the data table. Supports `[(state)]`. */
  readonly state = model<Partial<DataTableState>>({});
  readonly size = input<NonNullable<FilterBarOptions["size"]>>("md");
  /** The search field. */
  readonly search = input(true, { transform: booleanAttribute });
  /** Ids of filters that are always on screen. The others come from the "Filter" button. */
  readonly pinned = input<readonly string[]>([]);
  /** Saved filters, as buttons above the bar. */
  readonly views = input<readonly FilterBarView[]>([]);
  /** How many rows are left. */
  readonly count = input(undefined, { transform: optionalNumber });
  /** For dates and numbers, e.g. "nl-NL". */
  readonly locale = input<string>();
  readonly labels = input<Partial<FilterBarLabels>>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  protected readonly searchPath = COMMAND_SEARCH_ICON_PATH;
  protected readonly chevronPath = MEGA_MENU_ICON_PATH;
  protected readonly removePath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly addPath = FILTER_BAR_ADD_ICON_PATH;

  /** Added, but without a value so far. */
  private readonly added = signal<string | null>(null);
  protected readonly openFilter = signal<string | null>(null);
  protected readonly texts = computed(() => ({ ...FILTER_BAR_LABELS, ...this.labels() }));
  protected readonly current = computed(() => resolveDataTableState(this.state()));
  protected readonly className = computed(() =>
    getFilterBarClassName({ size: this.size(), variant: this.variant(), bordered: this.bordered() }),
  );
  protected readonly items = computed(() =>
    getFilterBarItems(this.columns(), this.current(), { pinned: this.pinned(), added: this.added() }),
  );
  protected readonly shown = computed(() =>
    this.items().shown.map((column) => {
      const value = this.current().filters[column.id];
      const text = getFilterText(column, value, {
        data: this.data(),
        locale: this.locale(),
        labels: this.texts(),
      });
      return { column, value, text };
    }),
  );
  protected readonly canAdd = computed(
    () =>
      this.items().others.length > 0 &&
      getFilterColumns(this.columns()).some((column) => !this.pinned().includes(column.id)),
  );
  protected readonly canClear = computed(
    () =>
      this.shown().some((one) => !isFilterEmpty(one.value)) ||
      (this.search() && this.current().search.trim() !== ""),
  );
  protected readonly activeView = computed(() => getActiveFilterView(this.views(), this.current()));

  protected setSearch(text: string): void {
    this.state.set(setSearch(this.current(), text));
  }
  protected change(column: string, value: DataTableFilterValue | undefined): void {
    // Stays while its panel is open, also when it is made empty.
    this.added.set(column);
    this.state.set(setFilter(this.current(), column, value));
  }
  protected applyView(view: FilterBarView): void {
    this.added.set(null);
    this.state.set(applyFilterView(this.current(), view));
  }
  protected show(column: string): void {
    this.added.set(column);
    this.openFilter.set(column);
  }
  protected close(column: string): void {
    if (this.openFilter() === column) this.openFilter.set(null);
    if (!isFilterEmpty(this.current().filters[column]) || this.pinned().includes(column)) return;
    this.added.set(null);
    this.catchFocus();
  }
  protected remove(column: string): void {
    this.openFilter.set(null);
    this.added.set(null);
    this.state.set(setFilter(this.current(), column, undefined));
    this.catchFocus();
  }
  protected clear(): void {
    this.added.set(null);
    this.state.set(clearFilters(this.current()));
    this.catchFocus();
  }

  /** A filter that goes away takes the focus with it. Then the row gets it back. */
  private catchFocus(): void {
    afterNextRender(
      () =>
        // After the popover has tried to give the focus to a button that is gone.
        queueMicrotask(() => {
          const { activeElement, body } = this.document;
          if (activeElement && activeElement !== body && activeElement.isConnected) return;
          const row = this.host.querySelector(".nexa-filter-bar__row");
          const add = row?.querySelector<HTMLElement>(".nexa-filter-bar__add");
          (add ?? row?.querySelector<HTMLElement>("input, button"))?.focus();
        }),
      { injector: this.injector },
    );
  }
}
