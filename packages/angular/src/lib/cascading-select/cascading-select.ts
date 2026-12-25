import type { ElementRef } from "@angular/core";
import {
  Component,
  DOCUMENT,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  CASCADE_BACK_ICON_PATH,
  CASCADE_CLASS,
  CASCADE_DRILL_WIDTH,
  CASCADE_NEXT_ICON_PATH,
  CASCADING_SELECT_LABELS,
  LISTBOX_CHECK_ICON_PATH,
  LISTBOX_CHEVRON_ICON_PATH,
  LISTBOX_CLEAR_ICON_PATH,
  createId,
  createTypeahead,
  cx,
  getCascadeChildren,
  getCascadeColumns,
  getCascadeKeyAction,
  getCascadeOptionAttributes,
  getCascadeOptionId,
  getCascadeOptions,
  getCascadeText,
  getCascadingSelectClassName,
  getInitialCascadePath,
  getSelectTriggerAttributes,
  isBranch,
  isSamePath,
  openLayer,
  positionFloating,
  scrollOptionIntoView,
  searchCascade,
  toCascadeKey,
  type CascadeLoaded,
  type CascadeOption,
  type CascadePath,
  type CascadingSelectLabels,
  type CascadingSelectOptions,
  type FloatingPlacement,
} from "@nexa-ui/core";
import { FIELD_FOOTER, NexaBoxField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * Choose step by step: country, city, street.
 *
 *   <nexa-cascading-select label="Place" [options]="places" [(value)]="path" />
 *
 * Works with `[formControl]` and `[(ngModel)]` too. The value is a list, from the first step to the last.
 */
@Component({
  selector: "nexa-cascading-select",
  imports: [NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <span class="nexa-input__label" [id]="ids().label" (click)="focus()">
        {{ label() }}
        @if (field().required) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </span>
    }
    <div class="nexa-input__control" #control>
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <div
        #trigger
        class="nexa-select__trigger"
        aria-haspopup="tree"
        [id]="attrs().id"
        [attr.role]="attrs().role"
        [attr.tabindex]="attrs().tabIndex ?? null"
        [attr.aria-expanded]="attrs()['aria-expanded']"
        [attr.aria-controls]="open() ? treeId + '-tree' : null"
        [attr.aria-activedescendant]="open() && !searchable() ? activeId() : null"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-labelledby]="attrs()['aria-labelledby'] ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="attrs()['aria-invalid'] ?? null"
        [attr.aria-required]="attrs()['aria-required'] ?? null"
        [attr.aria-readonly]="attrs()['aria-readonly'] ?? null"
        [attr.aria-disabled]="attrs()['aria-disabled'] ?? null"
        [attr.aria-busy]="attrs()['aria-busy'] ?? null"
        (keydown)="onKeyDown($event)"
        (click)="open() ? close() : show()"
        (blur)="onBlur()"
      >
        @if (text()) {
          <span class="nexa-select__value">{{ text() }}</span>
        } @else {
          <span class="nexa-select__placeholder">{{ placeholder() ?? "Select…" }}</span>
        }
      </div>
      @if (loading()) {
        <span class="nexa-input__spinner" aria-hidden="true"></span>
      }
      @if (clearable() && !locked() && value()?.length) {
        <button
          type="button"
          class="nexa-select__clear"
          [attr.aria-label]="texts().clear"
          (click)="set(null); focus()"
        >
          <svg nexaPathIcon [d]="clearPath" />
        </button>
      }
      <span class="nexa-select__chevron" aria-hidden="true" [attr.data-state]="open() ? 'open' : 'closed'">
        <svg nexaPathIcon [d]="chevronPath" />
      </span>
    </div>
    ${FIELD_FOOTER}
    @if (name()) {
      @for (one of value() ?? []; track $index) {
        <input type="hidden" [name]="name()" [value]="one" [disabled]="field().disabled" />
      }
    }
    @if (open()) {
      <div
        #panel
        [class]="panelClass()"
        [attr.data-searching]="results() ? '' : null"
        (mousedown)="keepFocus($event)"
      >
        @if (searchable()) {
          <input
            #search
            type="text"
            class="nexa-cascade__search"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            autocomplete="off"
            [attr.aria-controls]="treeId + '-tree'"
            [attr.aria-activedescendant]="activeId()"
            [attr.aria-label]="texts().search"
            [attr.placeholder]="texts().search"
            [value]="query()"
            (input)="onQuery($event)"
            (keydown)="onSearchKey($event)"
          />
        }
        @if (!results() && back(); as parent) {
          <button
            type="button"
            class="nexa-cascade__back"
            tabindex="-1"
            [attr.aria-label]="texts().back + ': ' + parent.label"
            (click)="moveTo(columns()[0]!.parent)"
          >
            <svg nexaPathIcon [d]="backPath" />{{ parent.label }}
          </button>
        }
        <div
          class="nexa-cascade__columns"
          role="tree"
          [id]="treeId + '-tree'"
          [attr.aria-labelledby]="label() ? ids().label : null"
          [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        >
          @if (results()) {
            <div class="nexa-cascade__column" role="group">
              @for (row of resultRows(); track row.key) {
                <div
                  class="nexa-cascade__option"
                  [id]="row.attrs.id"
                  [attr.role]="row.attrs.role"
                  [attr.aria-level]="row.attrs['aria-level']"
                  [attr.aria-selected]="row.attrs['aria-selected']"
                  [attr.aria-disabled]="row.attrs['aria-disabled'] ?? null"
                  [attr.data-active]="row.attrs['data-active'] ?? null"
                  [attr.data-chosen]="row.attrs['data-chosen'] ?? null"
                  (pointermove)="onResultMove($event, row.key, row.disabled)"
                  (click)="choose(row.path)"
                >
                  <span class="nexa-cascade__text">{{ row.label }}</span>
                </div>
              }
            </div>
          } @else {
            @for (column of columnRows(); track column.key) {
              <div class="nexa-cascade__column" role="group">
                @for (row of column.rows; track row.option.value) {
                  <div
                    class="nexa-cascade__option"
                    [id]="row.attrs.id"
                    [attr.role]="row.attrs.role"
                    [attr.aria-level]="row.attrs['aria-level']"
                    [attr.aria-selected]="row.attrs['aria-selected']"
                    [attr.aria-expanded]="row.attrs['aria-expanded'] ?? null"
                    [attr.aria-disabled]="row.attrs['aria-disabled'] ?? null"
                    [attr.data-active]="row.attrs['data-active'] ?? null"
                    [attr.data-open]="row.attrs['data-open'] ?? null"
                    [attr.data-chosen]="row.attrs['data-chosen'] ?? null"
                    (pointermove)="onOptionMove($event, row.option, row.path, row.open)"
                    (click)="press(row.option, row.path)"
                  >
                    <span class="nexa-cascade__text">
                      {{ row.option.label }}
                      @if (row.option.description) {
                        <span class="nexa-cascade__description">{{ row.option.description }}</span>
                      }
                    </span>
                    @if (row.attrs["aria-selected"] === "true") {
                      <svg nexaPathIcon [d]="checkPath" />
                    }
                    @if (row.branch) {
                      <svg nexaPathIcon class="nexa-cascade__next" [d]="nextPath" />
                    }
                  </div>
                } @empty {
                  <div class="nexa-cascade__status" role="status">{{ column.status }}</div>
                }
              </div>
            }
          }
        </div>
        @if (results()?.length === 0) {
          <div class="nexa-cascade__status" role="status">{{ texts().noResults }}</div>
        }
      </div>
    }
  `,
})
export class NexaCascadingSelect extends NexaBoxField {
  readonly options = input<readonly CascadeOption[]>([]);
  /** Gets the next step of an option with `hasChildren`. Asked once per option. */
  readonly loadChildren =
    input<(option: CascadeOption, path: readonly string[]) => Promise<readonly CascadeOption[]>>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  /** A step before the last one can be chosen too. */
  readonly anyLevel = input(false, { transform: booleanAttribute });
  /** "columns": next to each other. "drill": one at a time. "auto": what fits. */
  readonly layout = input<CascadingSelectOptions["layout"]>("auto");
  readonly expandOn = input<CascadingSelectOptions["expandOn"]>("click");
  /** A search field that looks through all steps at once. */
  readonly searchable = input(false, { transform: booleanAttribute });
  /** Shows only the last step in the field: "Utrecht". */
  readonly lastOnly = input(false, { transform: booleanAttribute });
  /** Between the steps. */
  readonly separator = input<string>();
  readonly placement = input<FloatingPlacement>();
  readonly offset = input(undefined, { transform: optionalNumber });
  readonly labels = input<Partial<CascadingSelectLabels>>();
  /** The values from the first step to the last, or null. Supports `[(value)]`. */
  readonly value = model<readonly string[] | null>(null);
  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** After a choice: the chosen options themselves, in the same order. */
  readonly chosen = output<CascadeOption[]>();

  protected readonly chevronPath = LISTBOX_CHEVRON_ICON_PATH;
  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly checkPath = LISTBOX_CHECK_ICON_PATH;
  protected readonly nextPath = CASCADE_NEXT_ICON_PATH;
  protected readonly backPath = CASCADE_BACK_ICON_PATH;
  protected readonly treeId = createId("nexa-cascade");
  private readonly document = inject(DOCUMENT);
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>("trigger");
  private readonly control = viewChild.required<ElementRef<HTMLElement>>("control");
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  private readonly search = viewChild<ElementRef<HTMLInputElement>>("search");
  private readonly typeahead = createTypeahead();
  private readonly requested = new Set<string>();
  private byPointer = false;

  private readonly loaded = signal<CascadeLoaded>({});
  private readonly active = signal<CascadePath>([]);
  protected readonly query = signal("");

  protected readonly texts = computed(() => ({ ...CASCADING_SELECT_LABELS, ...this.labels() }));
  protected readonly className = computed(() => getCascadingSelectClassName(this.field()));
  protected readonly attrs = computed(() =>
    getSelectTriggerAttributes(
      this.field(),
      this.treeId,
      this.ids(),
      { open: this.open(), activeIndex: -1 },
      { label: !!this.label(), helperText: !!this.helperText(), errorText: !!this.errorText() },
    ),
  );
  protected readonly text = computed(() =>
    getCascadeText(this.options(), this.value(), {
      loaded: this.loaded(),
      separator: this.separator(),
      lastOnly: this.lastOnly(),
    }),
  );
  protected readonly activeId = computed(() =>
    this.active().length ? getCascadeOptionId(this.treeId, this.active()) : null,
  );
  /** One column at a time. */
  private readonly drill = computed(() => {
    const layout = this.layout();
    this.open();
    return (
      layout === "drill" ||
      (layout !== "columns" && (this.document.defaultView?.innerWidth ?? 0) < CASCADE_DRILL_WIDTH)
    );
  });
  protected readonly panelClass = computed(() =>
    cx(CASCADE_CLASS, `${CASCADE_CLASS}--${this.size() ?? "md"}`, this.drill() && `${CASCADE_CLASS}--drill`),
  );
  protected readonly columns = computed(() => {
    const columns = getCascadeColumns(this.options(), this.active(), this.loaded());
    const at = this.active().length;
    return this.drill() ? columns.slice(at - 1, at) : columns;
  });
  protected readonly back = computed(() => {
    const [first] = this.columns();
    return this.drill() && first
      ? getCascadeOptions(this.options(), first.parent, this.loaded()).at(-1)
      : undefined;
  });
  protected readonly columnRows = computed(() =>
    this.columns().map((column) => ({
      key: toCascadeKey(column.parent),
      status:
        column.status === "loading"
          ? this.texts().loading
          : column.status === "error"
            ? this.texts().loadError
            : this.texts().empty,
      rows: column.options.map((option) => {
        const path = [...column.parent, option.value];
        const branch = isBranch(option);
        const open = branch && isSamePath(this.active().slice(0, path.length), path);
        const state = { active: this.active(), value: this.value(), open };
        return {
          option,
          path,
          branch,
          open,
          attrs: getCascadeOptionAttributes(this.treeId, path, option, state),
        };
      }),
    })),
  );
  protected readonly results = computed(() => (this.query().trim() ? this.find(this.query()) : null));
  protected readonly resultRows = computed(() =>
    (this.results() ?? []).map((one) => {
      const key = toCascadeKey(one.path);
      const value = this.value();
      return {
        key,
        path: one.path,
        label: one.label,
        disabled: one.disabled,
        attrs: getCascadeOptionAttributes(
          this.treeId,
          [key],
          { value: key, label: one.label, disabled: one.disabled },
          { active: this.active(), value: value && isSamePath(value, one.path) ? [key] : null, open: false },
        ),
      };
    }),
  );

  constructor() {
    super();
    const doc = this.document;
    afterRenderEffect((onCleanup) => {
      const element = this.panel()?.nativeElement;
      if (!element) return;
      const control = untracked(this.control).nativeElement;
      // "Portal": move the panel to <body>. Angular still owns the node.
      doc.body.appendChild(element);
      // Opened with [open]: nothing is highlighted yet.
      if (untracked(this.active).length === 0) untracked(() => this.start());
      untracked(this.search)?.nativeElement.focus({ preventScroll: true });
      const closeLayer = openLayer(doc, {
        id: this.treeId,
        element,
        getInsideElements: () => [control],
        onEscape: () => this.close(),
        onOutsidePress: () => this.close(),
      });
      onCleanup(() => {
        closeLayer();
        element.remove();
      });
    });
    afterRenderEffect((onCleanup) => {
      const floating = this.panel()?.nativeElement;
      if (!floating) return;
      // Another number of steps is another width.
      this.columns();
      onCleanup(
        positionFloating({
          reference: this.control().nativeElement,
          floating,
          options: { placement: this.placement() ?? "bottom-start", offset: this.offset() ?? 4 },
        }),
      );
    });
    afterRenderEffect(() => {
      const id = this.activeId();
      this.columns();
      const pointer = this.byPointer;
      this.byPointer = false;
      const option = id ? doc.getElementById(id) : null;
      const column = option?.closest<HTMLElement>(".nexa-cascade__column");
      if (!option || !column || pointer) return;
      scrollOptionIntoView(column, option);
      // Many steps: the newest one comes into view.
      column.nextElementSibling?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    });
  }

  focus(): void {
    this.trigger().nativeElement.focus();
  }
  writeValue(value: unknown): void {
    this.value.set(Array.isArray(value) ? value : null);
  }
  show(): void {
    if (this.locked()) return;
    this.start();
    this.open.set(true);
  }
  close(focus = false): void {
    this.open.set(false);
    this.active.set([]);
    if (focus) this.focus();
  }

  protected override getFieldOptions(): CascadingSelectOptions {
    return {
      ...super.getFieldOptions(),
      loading: this.loading(),
      clearable: this.clearable(),
    } as CascadingSelectOptions;
  }
  protected set(value: readonly string[] | null): void {
    this.value.set(value);
    this.onChange(value);
    this.chosen.emit(value ? getCascadeOptions(this.options(), value, this.loaded()) : []);
  }
  protected moveTo(path: CascadePath): void {
    this.active.set(path);
    this.load(path);
  }
  protected choose(path: CascadePath): void {
    const found = getCascadeOptions(this.options(), path, this.loaded());
    const option = found[path.length - 1];
    if (!option || found.some((one) => one.disabled)) return;
    if (isBranch(option) && !this.anyLevel()) {
      // Not a choice yet: go to the next step.
      const next = getCascadeChildren(this.options(), path, this.loaded());
      const first = typeof next === "string" ? undefined : next.find((one) => !one.disabled);
      this.moveTo(first ? [...path, first.value] : path);
      return;
    }
    this.set(path);
    this.close(true);
  }
  protected press(option: CascadeOption, path: CascadePath): void {
    if (option.disabled) return;
    // With `anyLevel` the first press opens, the second one chooses.
    const goes = this.anyLevel() ? !isSamePath(this.active(), path) : !this.drill();
    if (isBranch(option) && goes) this.moveTo(path);
    else this.choose(path);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    if (this.open()) return this.onPanelKey(event);
    if (!["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    this.show();
  }
  protected onSearchKey(event: KeyboardEvent): void {
    this.onPanelKey(event);
    // The panel is at the end of the page: go on from the field.
    if (event.key === "Tab") this.focus();
  }
  protected onQuery(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.query.set(query);
    const first = query.trim() ? this.find(query).find((one) => !one.disabled) : null;
    if (first) this.active.set([toCascadeKey(first.path)]);
    else this.active.set(getInitialCascadePath(this.options(), this.value(), this.loaded()));
  }
  protected onResultMove(event: PointerEvent, key: string, disabled: boolean | undefined): void {
    if ((event.movementX === 0 && event.movementY === 0) || disabled || this.active()[0] === key) return;
    this.byPointer = true;
    this.active.set([key]);
  }
  protected onOptionMove(event: PointerEvent, option: CascadeOption, path: CascadePath, open: boolean): void {
    if (this.expandOn() !== "hover" || this.drill() || option.disabled || open) return;
    if ((event.movementX === 0 && event.movementY === 0) || isSamePath(this.active(), path)) return;
    this.byPointer = true;
    this.moveTo(path);
  }
  /** Focus stays in the field. */
  protected keepFocus(event: Event): void {
    if (event.target !== this.search()?.nativeElement) event.preventDefault();
  }
  protected onBlur(): void {
    // Switching to another window also blurs, but the element stays active.
    if (this.document.activeElement === this.trigger().nativeElement) return;
    if (this.searchable() && this.open()) return;
    this.close();
    this.onTouched();
  }

  private start(): void {
    this.query.set("");
    this.moveTo(getInitialCascadePath(this.options(), this.value(), this.loaded()));
  }
  private find(query: string) {
    return searchCascade(this.options(), query, {
      loaded: this.loaded(),
      anyLevel: this.anyLevel(),
      separator: this.separator(),
    });
  }
  private onPanelKey(event: KeyboardEvent): void {
    if (event.isComposing) return;
    const results = this.results();
    const loaded = this.loaded();
    // With results on screen it is one list.
    const list: readonly CascadeOption[] = results
      ? results.map((one) => ({ value: toCascadeKey(one.path), label: one.label, disabled: one.disabled }))
      : this.options();
    const rtl = getComputedStyle(this.trigger().nativeElement).direction === "rtl";
    const searching = this.searchable() && (this.query() !== "" || event.key === " ");
    const action = getCascadeKeyAction(event.key, list, this.active(), { loaded, rtl, searching });
    if (!action) {
      this.typeAhead(event);
      return;
    }
    if (action.type === "leave") {
      this.close();
      return;
    }
    event.preventDefault();
    if (action.type === "close") {
      event.stopPropagation();
      this.close(true);
    } else if (action.type === "move") {
      if (results) this.active.set(action.path);
      else this.moveTo(action.path);
    } else {
      const path = results?.find((one) => toCascadeKey(one.path) === this.active()[0])?.path;
      if (path || !results) this.choose(path ?? this.active());
    }
  }
  private typeAhead(event: KeyboardEvent): void {
    if (this.searchable() || event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    const active = this.active();
    const parent = active.slice(0, -1);
    const siblings = getCascadeChildren(this.options(), parent, this.loaded());
    if (typeof siblings === "string") return;
    const at = siblings.findIndex((one) => one.value === active.at(-1));
    const found = this.typeahead.type(event.key, siblings, at);
    if (found !== -1) this.moveTo([...parent, siblings[found]!.value]);
  }
  /** Asks for the next step when it isn't there. */
  private load(path: CascadePath): void {
    const loadChildren = this.loadChildren();
    const key = toCascadeKey(path);
    const option = getCascadeOptions(this.options(), path, this.loaded())[path.length - 1];
    if (!loadChildren || !option?.hasChildren || option.children || option.disabled) return;
    if (this.requested.has(key)) return;
    this.requested.add(key);
    this.loaded.update((all) => ({ ...all, [key]: "loading" }));
    loadChildren(option, path).then(
      (children) => this.loaded.update((all) => ({ ...all, [key]: children })),
      () => {
        // Going there again tries again.
        this.requested.delete(key);
        this.loaded.update((all) => ({ ...all, [key]: "error" }));
      },
    );
  }
}
