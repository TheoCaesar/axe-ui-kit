/** Parts of <nexa-data-table>. Only the ng-template directives are public. */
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
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NexaDatePicker } from "../date-picker/date-picker";
import { NexaInput } from "../input/input";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_POPOVER } from "../popover/popover";
import { NexaSelect } from "../select/select";

/** Turns a state into the next one. */
export type DataTableChange = (state: DataTableState) => DataTableState;

/** Base of the templates that belong to one column. */
@Directive()
export abstract class NexaTableColumnTemplate {
  /** Id of the column. */
  abstract readonly column: () => string;
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Draws the cells of a column: `<ng-template nexaTableCell="name" let-row let-value="value">`. */
@Directive({ selector: "ng-template[nexaTableCell]" })
export class NexaTableCell extends NexaTableColumnTemplate {
  readonly column = input.required<string>({ alias: "nexaTableCell" });
}

/** Draws the title of a column: `<ng-template nexaTableHeader="name">`. */
@Directive({ selector: "ng-template[nexaTableHeader]" })
export class NexaTableHeader extends NexaTableColumnTemplate {
  readonly column = input.required<string>({ alias: "nexaTableHeader" });
}

/** Footer of a column, with every row that passes the filters: `<ng-template nexaTableFooter="name" let-rows>`. */
@Directive({ selector: "ng-template[nexaTableFooter]" })
export class NexaTableFooter extends NexaTableColumnTemplate {
  readonly column = input.required<string>({ alias: "nexaTableFooter" });
}

/** Content below a row, opened with a button: `<ng-template nexaTableDetail let-row>`. */
@Directive({ selector: "ng-template[nexaTableDetail]" })
export class NexaTableDetail {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Your own buttons in the toolbar: `<ng-template nexaTableToolbar>`. */
@Directive({ selector: "ng-template[nexaTableToolbar]" })
export class NexaTableToolbar {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Buttons for the selected rows, or the one selected row: `<ng-template nexaTableBulkActions let-rows let-ids="ids">`. */
@Directive({ selector: "ng-template[nexaTableBulkActions]" })
export class NexaTableBulkActions {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Items of a right-click menu for a row: `<ng-template nexaTableRowMenu let-row>` with `<button nexaMenuItem>`s.
 * Not everybody finds a right-click, so offer the same with buttons in an `actions` column.
 */
@Directive({ selector: "ng-template[nexaTableRowMenu]" })
export class NexaTableRowMenu {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Shown when there is no data at all: `<ng-template nexaTableEmpty>`. */
@Directive({ selector: "ng-template[nexaTableEmpty]" })
export class NexaTableEmpty {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** An icon of the table. On the <svg> itself, because the styles of buttons expect that as their child. */
@Component({
  selector: "svg[nexaDataTableIcon]",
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
export class NexaDataTableIcon {
  readonly d = input.required<string>();
}

/** The field(s) of one filter. */
@Component({
  selector: "nexa-data-table-filter",
  imports: [NexaInput, NexaSelect, NexaCheckbox, NexaDatePicker],
  host: { style: "display: contents" },
  template: `
    @switch (column().filter) {
      @case ("select") {
        @if (compact()) {
          <nexa-select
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
          <fieldset class="nexa-data-table__options" [attr.aria-label]="name()">
            @for (option of options(); track option.value) {
              <nexa-checkbox
                size="sm"
                [checked]="chosen().includes(option.value)"
                (checkedChange)="choose(option.value, $event === true)"
                >{{ option.label }}</nexa-checkbox
              >
            }
          </fieldset>
        }
      }
      @case ("number") {
        <div class="nexa-data-table__range" role="group" [attr.aria-label]="name()">
          @for (end of ends; track end) {
            <nexa-input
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
        <div class="nexa-data-table__range" role="group" [attr.aria-label]="name()">
          @for (end of ends; track end) {
            <nexa-date-picker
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
        <nexa-input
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
export class NexaDataTableFilter<T> {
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
  selector: "nexa-data-table-head",
  imports: [NgTemplateOutlet, NEXA_MENU, NEXA_POPOVER, NexaButton, NexaDataTableFilter, NexaDataTableIcon],
  host: { style: "display: contents" },
  template: `
    <ng-template #title>
      <span class="nexa-data-table__title">
        @if (titleTemplate(); as custom) {
          <ng-container [ngTemplateOutlet]="custom" />
        } @else {
          {{ column().header }}
        }
      </span>
    </ng-template>

    <div class="nexa-data-table__head-content">
      @if (can().sort) {
        <button
          type="button"
          class="nexa-data-table__sort"
          [attr.data-sorted]="sort() ? '' : null"
          (click)="onSort($event)"
        >
          <ng-container [ngTemplateOutlet]="title" />
          <svg nexaDataTableIcon [d]="icons[sort() ?? 'unsorted']" />
          @if (sortOrder(); as order) {
            <span class="nexa-data-table__sort-order">&ngsp;{{ order }}</span>
          }
        </button>
      } @else {
        <ng-container [ngTemplateOutlet]="title" />
      }
      @if (can().filter && options().filterDisplay === "popover") {
        <button
          type="button"
          class="nexa-data-table__icon-button"
          data-no-drag
          [nexaPopoverTrigger]="filter"
          [attr.aria-label]="labels().filter(column().header)"
          [attr.data-active]="filtered() ? '' : null"
        >
          <svg nexaDataTableIcon [d]="icons.filter" />
        </button>
        <nexa-popover
          #filter
          size="sm"
          placement="bottom-start"
          [ariaLabel]="labels().filter(column().header)"
        >
          <div class="nexa-data-table__filter">
            <nexa-data-table-filter
              [column]="column()"
              [value]="state().filters[column().id]"
              [data]="data()"
              [labels]="labels()"
              [locale]="locale()"
              (changed)="setFilter($event)"
            />
            <button
              nexaButton
              size="sm"
              variant="ghost"
              [disabled]="!filtered()"
              (click)="setFilter(undefined)"
            >
              {{ labels().clearFilter }}
            </button>
          </div>
        </nexa-popover>
      }
      @if (hasMenu()) {
        <button
          type="button"
          class="nexa-data-table__icon-button"
          data-no-drag
          [nexaMenuTrigger]="menu"
          [attr.aria-label]="labels().columnMenu(column().header)"
        >
          <svg nexaDataTableIcon [d]="icons.menu" />
        </button>
        <nexa-menu #menu size="sm">
          @if (can().sort) {
            <button nexaMenuItem [disabled]="sort() === 'asc'" (click)="setSort('asc')">
              {{ labels().sortAsc }}
            </button>
            <button nexaMenuItem [disabled]="sort() === 'desc'" (click)="setSort('desc')">
              {{ labels().sortDesc }}
            </button>
            @if (sort()) {
              <button nexaMenuItem (click)="setSort(null)">{{ labels().clearSort }}</button>
            }
          }
          @if (can().group) {
            @if (can().sort) {
              <nexa-menu-separator />
            }
            <button nexaMenuItem [disabled]="isLast()" (click)="group()">{{ labels().groupBy }}</button>
          }
          @if (can().pin) {
            @if (can().sort || can().group) {
              <nexa-menu-separator />
            }
            @if (view().pin !== "start") {
              <button nexaMenuItem (click)="pin('start')">{{ labels().pinStart }}</button>
            }
            @if (view().pin !== "end") {
              <button nexaMenuItem (click)="pin('end')">{{ labels().pinEnd }}</button>
            }
            @if (view().pin) {
              <button nexaMenuItem (click)="pin(null)">{{ labels().unpin }}</button>
            }
          }
          @if (can().reorder) {
            @if (can().sort || can().group || can().pin) {
              <nexa-menu-separator />
            }
            <button nexaMenuItem [disabled]="before() === null" (click)="move(before(), 'before')">
              {{ labels().moveStart }}
            </button>
            <button nexaMenuItem [disabled]="after() === null" (click)="move(after(), 'after')">
              {{ labels().moveEnd }}
            </button>
          }
          @if (can().hide) {
            @if (can().sort || can().group || can().pin || can().reorder) {
              <nexa-menu-separator />
            }
            <button nexaMenuItem [disabled]="isLast()" (click)="hide()">{{ labels().hide }}</button>
          }
        </nexa-menu>
      }
    </div>
    @if (can().resize) {
      <span
        class="nexa-data-table__resize"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        [attr.aria-label]="labels().resize(column().header)"
        [attr.data-resize]="column().id"
      ></span>
    }
  `,
})
export class NexaDataTableHead<T> {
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
  selector: "nexa-data-table-toolbar",
  imports: [NgTemplateOutlet, NEXA_MENU, NexaButton, NexaInput, NexaDataTableIcon],
  host: { style: "display: contents" },
  template: `
    @if (visible()) {
      <div class="nexa-data-table__toolbar">
        @if (options().showSearch) {
          <div class="nexa-data-table__search">
            <nexa-input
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
          <button nexaButton size="sm" variant="ghost" (click)="clear()">{{ labels().clearFilters }}</button>
        }
        <span class="nexa-data-table__spacer"></span>
        @if (template(); as own) {
          <ng-container [ngTemplateOutlet]="own" />
        }
        @if (options().showColumns) {
          <button nexaButton size="sm" variant="ghost" [nexaMenuTrigger]="columnsMenu">
            <svg nexaDataTableIcon [d]="icons.columns" />{{ labels().columns }}
          </button>
          <nexa-menu #columnsMenu size="sm" placement="bottom-end">
            @for (column of hideable(); track column.id) {
              <button
                nexaMenuCheckboxItem
                [checked]="isShown(column.id)"
                [disabled]="isShown(column.id) && shownCount() === 1"
                (checkedChange)="setShown(column.id, $event)"
              >
                {{ column.header }}
              </button>
            }
          </nexa-menu>
        }
        @if (options().showDensity) {
          <button nexaButton size="sm" variant="ghost" [nexaMenuTrigger]="densityMenu">
            <svg nexaDataTableIcon [d]="icons.density" />{{ labels().density }}
          </button>
          <nexa-menu #densityMenu size="sm" placement="bottom-end">
            <nexa-menu-group
              nexaMenuRadioGroup
              [attr.aria-label]="labels().density"
              [value]="state().density ?? options().size"
              (valueChange)="setDensity($event)"
            >
              @for (size of sizes; track size) {
                <button nexaMenuRadioItem [value]="size">{{ labels().densities[size] }}</button>
              }
            </nexa-menu-group>
          </nexa-menu>
        }
        @if (options().showExport) {
          <button nexaButton size="sm" variant="ghost" (click)="exportCsv.emit()">
            <svg nexaDataTableIcon [d]="icons.export" />{{ labels().export }}
          </button>
        }
      </div>
    }
    @if (grouped().length > 0) {
      <div class="nexa-data-table__groups">
        @for (column of grouped(); track column.id) {
          <button
            type="button"
            class="nexa-data-table__chip"
            [attr.aria-label]="labels().ungroup(column.header)"
            (click)="ungroup(column.id)"
          >
            {{ column.header }}<svg nexaDataTableIcon [d]="clearIcon" />
          </button>
        }
      </div>
    }
  `,
})
export class NexaDataTableToolbar<T> {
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
  protected readonly filtered = computed(
    () => this.options().filterDisplay !== "none" && getActiveFilters(this.state()).length > 0,
  );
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
