/** Parts of <axe-data-table>. Only the ng-template directives are public. */
import {
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import {
  DATA_TABLE_ICON_PATHS,
  DATA_TABLE_SIZES,
  LISTBOX_CLEAR_ICON_PATH,
  clearFilters,
  getActiveFilters,
  getColumnAbilities,
  getFilterOptions,
  getMoveTarget,
  getSort,
  isFilterEmpty,
  moveColumn,
  setFilter,
  setHidden,
  setPin,
  setSearch,
  setSort,
  toggleGroupBy,
  toggleSort,
  type DataTableColumn,
  type DataTableColumnView,
  type DataTableDirection,
  type DataTableFilterValue,
  type DataTableLabels,
  type DataTablePin,
  type DataTableRange,
  type DataTableSize,
  type DataTableState,
  type ResolvedDataTableOptions,
} from "@axe-ui/core";
import { AxeButton } from "../button/button";
import { AxeCheckbox } from "../checkbox/checkbox";
import { AxeDatePicker } from "../date-picker/date-picker";
import { AxeInput } from "../input/input";
import { AXE_MENU } from "../menu/menu";
import { AXE_POPOVER } from "../popover/popover";
import { AxeSelect } from "../select/select";

/** Turns a state into the next one. */
export type DataTableChange = (state: DataTableState) => DataTableState;

/** Base of the templates that belong to one column. */
@Directive()
export abstract class AxeTableColumnTemplate {
  /** Id of the column. */
  abstract readonly column: () => string;
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Draws the cells of a column: `<ng-template axeTableCell="name" let-row let-value="value">`. */
@Directive({ selector: "ng-template[axeTableCell]" })
export class AxeTableCell extends AxeTableColumnTemplate {
  readonly column = input.required<string>({ alias: "axeTableCell" });
}

/** Draws the title of a column: `<ng-template axeTableHeader="name">`. */
@Directive({ selector: "ng-template[axeTableHeader]" })
export class AxeTableHeader extends AxeTableColumnTemplate {
  readonly column = input.required<string>({ alias: "axeTableHeader" });
}

/** Footer of a column, with every row that passes the filters: `<ng-template axeTableFooter="name" let-rows>`. */
@Directive({ selector: "ng-template[axeTableFooter]" })
export class AxeTableFooter extends AxeTableColumnTemplate {
  readonly column = input.required<string>({ alias: "axeTableFooter" });
}

/** Content below a row, opened with a button: `<ng-template axeTableDetail let-row>`. */
@Directive({ selector: "ng-template[axeTableDetail]" })
export class AxeTableDetail {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Your own buttons in the toolbar: `<ng-template axeTableToolbar>`. */
@Directive({ selector: "ng-template[axeTableToolbar]" })
export class AxeTableToolbar {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Buttons for the selected rows, or the one selected row: `<ng-template axeTableBulkActions let-rows let-ids="ids">`. */
@Directive({ selector: "ng-template[axeTableBulkActions]" })
export class AxeTableBulkActions {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Shown when there is no data at all: `<ng-template axeTableEmpty>`. */
@Directive({ selector: "ng-template[axeTableEmpty]" })
export class AxeTableEmpty {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** An icon of the table. On the <svg> itself, because the styles of buttons expect that as their child. */
@Component({
  selector: "svg[axeDataTableIcon]",
  host: {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  },
  template: `<svg:path [attr.d]="d()" />`,
})
export class AxeDataTableIcon {
  readonly d = input.required<string>();
}

/** The field(s) of one filter. */
@Component({
  selector: "axe-data-table-filter",
  imports: [AxeInput, AxeSelect, AxeCheckbox, AxeDatePicker],
  host: { style: "display: contents" },
  template: `
    @switch (column().filter) {
      @case ("select") {
        @if (compact()) {
          <axe-select
            size="sm"
            fullWidth
            multiple
            clearable
            maxShown="1"
            [matchTriggerWidth]="false"
            [ariaLabel]="name()"
            [clearLabel]="labels().clearFilter"
            [placeholder]="labels().filterAny"
            [emptyText]="labels().noResults"
            [options]="options()"
            [value]="chosen()"
            (valueChange)="changed.emit($event)"
          />
        } @else {
          <fieldset class="axe-data-table__options" [attr.aria-label]="name()">
            @for (option of options(); track option.value) {
              <axe-checkbox
                size="sm"
                [checked]="chosen().includes(option.value)"
                (checkedChange)="choose(option.value, $event === true)"
                >{{ option.label }}</axe-checkbox
              >
            }
          </fieldset>
        }
      }
      @case ("number") {
        <div class="axe-data-table__range" role="group" [attr.aria-label]="name()">
          @for (end of ends; track end) {
            <axe-input
              type="number"
              size="sm"
              fullWidth
              [label]="compact() ? undefined : endLabel(end)"
              [ariaLabel]="compact() ? name() + ': ' + endLabel(end) : undefined"
              [placeholder]="compact() ? endLabel(end) : undefined"
              [value]="endValue(end)"
              (valueChange)="setEnd(end, $event)"
            />
          }
        </div>
      }
      @case ("date") {
        <div class="axe-data-table__range" role="group" [attr.aria-label]="name()">
          @for (end of ends; track end) {
            <axe-date-picker
              size="sm"
              fullWidth
              clearable
              [label]="compact() ? undefined : endLabel(end)"
              [ariaLabel]="compact() ? name() + ': ' + endLabel(end) : undefined"
              [placeholder]="compact() ? endLabel(end) : undefined"
              [locale]="locale()"
              [labels]="labels().datePicker"
              [calendarLabels]="labels().calendar"
              [value]="endValue(end) || null"
              (valueChange)="setEnd(end, $event)"
            />
          }
        </div>
      }
      @default {
        <axe-input
          size="sm"
          fullWidth
          clearable
          [ariaLabel]="name()"
          [clearLabel]="labels().clearFilter"
          [value]="text()"
          (valueChange)="changed.emit($event)"
        />
      }
    }
  `,
})
export class AxeDataTableFilter<T> {
  readonly column = input.required<DataTableColumn<T>>();
  readonly value = input<DataTableFilterValue>();
  readonly data = input.required<readonly T[]>();
  readonly labels = input.required<DataTableLabels>();
  readonly locale = input<string>();
  /** In the filter row, where there is little room. */
  readonly compact = input(false, { transform: booleanAttribute });
  readonly changed = output<DataTableFilterValue | undefined>();

  protected readonly ends = ["min", "max"] as const;
  protected readonly name = computed(() => this.labels().filter(this.column().header));
  protected readonly options = computed(() => [...getFilterOptions(this.column(), this.data())]);
  protected readonly text = computed(() => {
    const value = this.value();
    return typeof value === "string" ? value : "";
  });
  protected readonly chosen = computed<readonly string[]>(() => {
    const value = this.value();
    return Array.isArray(value) ? value : [];
  });
  private readonly range = computed<DataTableRange>(() => {
    const value = this.value();
    return typeof value === "object" && !Array.isArray(value) ? (value as DataTableRange) : {};
  });

  protected choose(value: string, checked: boolean): void {
    const chosen = this.chosen();
    this.changed.emit(checked ? [...chosen, value] : chosen.filter((one) => one !== value));
  }
  protected endValue(end: "min" | "max"): string {
    return String(this.range()[end] ?? "");
  }
  protected setEnd(end: "min" | "max", value: string | null): void {
    this.changed.emit({ ...this.range(), [end]: value || undefined });
  }
  protected endLabel(end: "min" | "max"): string {
    const labels = this.labels();
    if (this.column().filter === "date") return end === "min" ? labels.filterFrom : labels.filterTo;
    return end === "min" ? labels.filterMin : labels.filterMax;
  }
}

/** What is in a header: title, sort button, filter, menu and the handle to resize. */
@Component({
  selector: "axe-data-table-head",
  imports: [NgTemplateOutlet, AXE_MENU, AXE_POPOVER, AxeButton, AxeDataTableFilter, AxeDataTableIcon],
  host: { style: "display: contents" },
  template: `
    <ng-template #title>
      <span class="axe-data-table__title">
        @if (titleTemplate(); as custom) {
          <ng-container [ngTemplateOutlet]="custom" />
        } @else {
          {{ column().header }}
        }
      </span>
    </ng-template>

    <div class="axe-data-table__head-content">
      @if (can().sort) {
        <button
          type="button"
          class="axe-data-table__sort"
          [attr.data-sorted]="sort() ? '' : null"
          (click)="onSort($event)"
        >
          <ng-container [ngTemplateOutlet]="title" />
          <svg axeDataTableIcon [d]="icons[sort() ?? 'unsorted']" />
          @if (sortOrder(); as order) {
            <span class="axe-data-table__sort-order">&ngsp;{{ order }}</span>
          }
        </button>
      } @else {
        <ng-container [ngTemplateOutlet]="title" />
      }
      @if (can().filter && options().filterDisplay === "popover") {
        <button
          type="button"
          class="axe-data-table__icon-button"
          data-no-drag
          [axePopoverTrigger]="filter"
          [attr.aria-label]="labels().filter(column().header)"
          [attr.data-active]="filtered() ? '' : null"
        >
          <svg axeDataTableIcon [d]="icons.filter" />
        </button>
        <axe-popover
          #filter
          size="sm"
          placement="bottom-start"
          [ariaLabel]="labels().filter(column().header)"
        >
          <div class="axe-data-table__filter">
            <axe-data-table-filter
              [column]="column()"
              [value]="state().filters[column().id]"
              [data]="data()"
              [labels]="labels()"
              [locale]="locale()"
              (changed)="setFilter($event)"
            />
            <button
              axeButton
              size="sm"
              variant="ghost"
              [disabled]="!filtered()"
              (click)="setFilter(undefined)"
            >
              {{ labels().clearFilter }}
            </button>
          </div>
        </axe-popover>
      }
      @if (hasMenu()) {
        <button
          type="button"
          class="axe-data-table__icon-button"
          data-no-drag
          [axeMenuTrigger]="menu"
          [attr.aria-label]="labels().columnMenu(column().header)"
        >
          <svg axeDataTableIcon [d]="icons.menu" />
        </button>
        <axe-menu #menu size="sm">
          @if (can().sort) {
            <button axeMenuItem [disabled]="sort() === 'asc'" (click)="setSort('asc')">
              {{ labels().sortAsc }}
            </button>
            <button axeMenuItem [disabled]="sort() === 'desc'" (click)="setSort('desc')">
              {{ labels().sortDesc }}
            </button>
            @if (sort()) {
              <button axeMenuItem (click)="setSort(null)">{{ labels().clearSort }}</button>
            }
          }
          @if (can().group) {
            @if (can().sort) {
              <axe-menu-separator />
            }
            <button axeMenuItem [disabled]="isLast()" (click)="group()">{{ labels().groupBy }}</button>
          }
          @if (can().pin) {
            @if (can().sort || can().group) {
              <axe-menu-separator />
            }
            @if (view().pin !== "start") {
              <button axeMenuItem (click)="pin('start')">{{ labels().pinStart }}</button>
            }
            @if (view().pin !== "end") {
              <button axeMenuItem (click)="pin('end')">{{ labels().pinEnd }}</button>
            }
            @if (view().pin) {
              <button axeMenuItem (click)="pin(null)">{{ labels().unpin }}</button>
            }
          }
          @if (can().reorder) {
            @if (can().sort || can().group || can().pin) {
              <axe-menu-separator />
            }
            <button axeMenuItem [disabled]="before() === null" (click)="move(before(), 'before')">
              {{ labels().moveStart }}
            </button>
            <button axeMenuItem [disabled]="after() === null" (click)="move(after(), 'after')">
              {{ labels().moveEnd }}
            </button>
          }
          @if (can().hide) {
            @if (can().sort || can().group || can().pin || can().reorder) {
              <axe-menu-separator />
            }
            <button axeMenuItem [disabled]="isLast()" (click)="hide()">{{ labels().hide }}</button>
          }
        </axe-menu>
      }
    </div>
    @if (can().resize) {
      <span
        class="axe-data-table__resize"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        [attr.aria-label]="labels().resize(column().header)"
        [attr.data-resize]="column().id"
      ></span>
    }
  `,
})
export class AxeDataTableHead<T> {
  readonly view = input.required<DataTableColumnView<T>>();
  readonly views = input.required<ReadonlyArray<DataTableColumnView<T>>>();
  readonly columns = input.required<ReadonlyArray<DataTableColumn<T>>>();
  readonly data = input.required<readonly T[]>();
  readonly state = input.required<DataTableState>();
  readonly options = input.required<ResolvedDataTableOptions>();
  readonly labels = input.required<DataTableLabels>();
  readonly locale = input<string>();
  readonly tree = input(false);
  readonly titleTemplate = input<TemplateRef<unknown>>();
  readonly changed = output<DataTableChange>();

  protected readonly icons = DATA_TABLE_ICON_PATHS;
  protected readonly column = computed(() => this.view().column!);
  protected readonly can = computed(() => getColumnAbilities(this.column(), this.options(), this.tree()));
  protected readonly hasMenu = computed(() => {
    const { sort, group, pin, reorder, hide } = this.can();
    return this.options().columnMenu && (sort || group || pin || reorder || hide);
  });
  protected readonly sort = computed(() => getSort(this.state(), this.column().id));
  /** 1, 2, … while sorting on more than one column. */
  protected readonly sortOrder = computed(() => {
    const { sort } = this.state();
    return sort.length > 1 ? sort.findIndex(({ id }) => id === this.column().id) + 1 : 0;
  });
  protected readonly filtered = computed(() => !isFilterEmpty(this.state().filters[this.column().id]));
  protected readonly before = computed(() => getMoveTarget(this.views(), this.column().id, -1));
  protected readonly after = computed(() => getMoveTarget(this.views(), this.column().id, 1));
  protected readonly isLast = computed(
    () => this.views().filter((view) => view.kind === "data").length === 1,
  );

  protected onSort(event: MouseEvent): void {
    const keep = event.shiftKey && this.options().multiSort;
    this.changed.emit((state) => toggleSort(state, this.column(), keep));
  }
  protected setSort(direction: DataTableDirection | null): void {
    this.changed.emit((state) => setSort(state, this.column().id, direction));
  }
  protected setFilter(value: DataTableFilterValue | undefined): void {
    this.changed.emit((state) => setFilter(state, this.column().id, value));
  }
  protected group(): void {
    this.changed.emit((state) => toggleGroupBy(state, this.column().id));
  }
  protected pin(pin: DataTablePin | null): void {
    this.changed.emit((state) => setPin(state, this.column().id, pin));
  }
  protected hide(): void {
    this.changed.emit((state) => setHidden(state, this.column().id, true));
  }
  protected move(target: string | null, place: "before" | "after"): void {
    if (target)
      this.changed.emit((state) => moveColumn(state, this.columns(), this.column().id, target, place));
  }
}

/** Search, the app's own buttons, and the menus for how the table looks. */
@Component({
  selector: "axe-data-table-toolbar",
  imports: [NgTemplateOutlet, AXE_MENU, AxeButton, AxeInput, AxeDataTableIcon],
  host: { style: "display: contents" },
  template: `
    @if (visible()) {
      <div class="axe-data-table__toolbar">
        @if (options().showSearch) {
          <div class="axe-data-table__search">
            <axe-input
              type="search"
              size="sm"
              fullWidth
              clearable
              [ariaLabel]="labels().search"
              [placeholder]="labels().search"
              [clearLabel]="labels().clearSearch"
              [value]="state().search"
              (valueChange)="search($event)"
            />
          </div>
        }
        @if (filtered()) {
          <button axeButton size="sm" variant="ghost" (click)="clear()">{{ labels().clearFilters }}</button>
        }
        <span class="axe-data-table__spacer"></span>
        @if (template(); as own) {
          <ng-container [ngTemplateOutlet]="own" />
        }
        @if (options().showColumns) {
          <button axeButton size="sm" variant="ghost" [axeMenuTrigger]="columnsMenu">
            <svg axeDataTableIcon [d]="icons.columns" />{{ labels().columns }}
          </button>
          <axe-menu #columnsMenu size="sm" placement="bottom-end">
            @for (column of hideable(); track column.id) {
              <button
                axeMenuCheckboxItem
                [checked]="isShown(column.id)"
                [disabled]="isShown(column.id) && shownCount() === 1"
                (checkedChange)="setShown(column.id, $event)"
              >
                {{ column.header }}
              </button>
            }
          </axe-menu>
        }
        @if (options().showDensity) {
          <button axeButton size="sm" variant="ghost" [axeMenuTrigger]="densityMenu">
            <svg axeDataTableIcon [d]="icons.density" />{{ labels().density }}
          </button>
          <axe-menu #densityMenu size="sm" placement="bottom-end">
            <axe-menu-group
              axeMenuRadioGroup
              [attr.aria-label]="labels().density"
              [value]="state().density ?? options().size"
              (valueChange)="setDensity($event)"
            >
              @for (size of sizes; track size) {
                <button axeMenuRadioItem [value]="size">{{ labels().densities[size] }}</button>
              }
            </axe-menu-group>
          </axe-menu>
        }
        @if (options().showExport) {
          <button axeButton size="sm" variant="ghost" (click)="exportCsv.emit()">
            <svg axeDataTableIcon [d]="icons.export" />{{ labels().export }}
          </button>
        }
      </div>
    }
    @if (grouped().length > 0) {
      <div class="axe-data-table__groups">
        @for (column of grouped(); track column.id) {
          <button
            type="button"
            class="axe-data-table__chip"
            [attr.aria-label]="labels().ungroup(column.header)"
            (click)="ungroup(column.id)"
          >
            {{ column.header }}<svg axeDataTableIcon [d]="clearIcon" />
          </button>
        }
      </div>
    }
  `,
})
export class AxeDataTableToolbar<T> {
  readonly columns = input.required<ReadonlyArray<DataTableColumn<T>>>();
  readonly state = input.required<DataTableState>();
  readonly options = input.required<ResolvedDataTableOptions>();
  readonly labels = input.required<DataTableLabels>();
  readonly template = input<TemplateRef<unknown>>();
  readonly changed = output<DataTableChange>();
  readonly exportCsv = output<void>();

  protected readonly icons = DATA_TABLE_ICON_PATHS;
  protected readonly clearIcon = LISTBOX_CLEAR_ICON_PATH;
  protected readonly sizes = DATA_TABLE_SIZES;
  protected readonly filtered = computed(() => getActiveFilters(this.state()).length > 0);
  protected readonly visible = computed(() => {
    const { showSearch, showColumns, showDensity, showExport } = this.options();
    return showSearch || showColumns || showDensity || showExport || this.filtered() || !!this.template();
  });
  protected readonly hideable = computed(() =>
    this.columns().filter((column) => getColumnAbilities(column, this.options()).hide),
  );
  protected readonly grouped = computed(() =>
    this.state().groupBy.flatMap((id) => this.columns().find((column) => column.id === id) ?? []),
  );
  protected readonly shownCount = computed(
    () => this.columns().filter(({ id }) => this.isShown(id) && !this.state().groupBy.includes(id)).length,
  );

  protected isShown(id: string): boolean {
    return !this.state().hidden.includes(id);
  }
  protected search(text: string): void {
    this.changed.emit((state) => setSearch(state, text));
  }
  protected clear(): void {
    this.changed.emit(clearFilters);
  }
  protected setShown(id: string, shown: boolean): void {
    this.changed.emit((state) => setHidden(state, id, !shown));
  }
  protected setDensity(density: string | null): void {
    this.changed.emit((state) => ({
      ...state,
      density: (density ?? undefined) as DataTableSize | undefined,
    }));
  }
  protected ungroup(id: string): void {
    this.changed.emit((state) => toggleGroupBy(state, id));
  }
}
