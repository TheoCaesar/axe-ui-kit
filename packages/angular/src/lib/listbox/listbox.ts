/** Shared by Select and Combobox. Only NexaOption is public. */
import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  Directive,
  type DoCheck,
  type ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";
import {
  LISTBOX_CHECK_ICON_PATH,
  LISTBOX_CHEVRON_ICON_PATH,
  LISTBOX_CLEAR_ICON_PATH,
  createId,
  getGroupedInputOptions,
  getListboxAttributes,
  getListboxClassName,
  getOptionAttributes,
  getOptionId,
  getSelectIds,
  groupOptions,
  isSelectClearVisible,
  isSelectLocked,
  openLayer,
  positionFloating,
  scrollOptionIntoView,
  showsInputError,
  splitMatch,
  toListboxValues,
  type FloatingOptions,
  type InputSize,
  type InputVariant,
  type ListboxOption,
  type SelectOptions,
} from "@nexa-ui/core";
import { INPUT_GROUP } from "../input-group/context";
import { NexaFloatingInputs, optionalNumber } from "../utils/floating";

/**
 * Draws options your own way, inside <nexa-select> or <nexa-combobox>:
 * `<ng-template nexaOption let-option let-selected="selected">{{ option.label }}</ng-template>`
 */
@Directive({ selector: "ng-template[nexaOption]" })
export class NexaOption {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** The open list, moved to <body>. */
@Component({
  selector: "nexa-listbox-popup",
  imports: [NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `
    <div #panel [class]="className()" (mousedown)="$event.preventDefault()">
      <div
        class="nexa-listbox__list"
        [id]="attrs().id"
        [attr.role]="attrs().role"
        [attr.aria-multiselectable]="attrs()['aria-multiselectable'] ?? null"
        [attr.aria-labelledby]="attrs()['aria-labelledby'] ?? null"
        [attr.aria-label]="labelledBy() ? null : (label() ?? null)"
      >
        @for (group of groups(); track group.label ?? "") {
          <div
            class="nexa-listbox__group"
            [attr.role]="group.label === undefined ? 'presentation' : 'group'"
            [attr.aria-labelledby]="group.label === undefined ? null : group.id"
          >
            @if (group.label !== undefined) {
              <div class="nexa-listbox__group-label" role="presentation" [id]="group.id">
                {{ group.label }}
              </div>
            }
            @for (row of group.rows; track row.option.value) {
              <div
                class="nexa-listbox__option"
                [id]="row.attrs.id"
                [attr.role]="row.attrs.role"
                [attr.aria-selected]="row.attrs['aria-selected']"
                [attr.aria-disabled]="row.attrs['aria-disabled'] ?? null"
                [attr.data-active]="row.attrs['data-active'] ?? null"
                (pointermove)="onPointerMove($event, row.index, row.option)"
                (click)="choose.emit(row.index)"
              >
                <span class="nexa-listbox__option-text">
                  @if (optionTemplate(); as template) {
                    <ng-container
                      [ngTemplateOutlet]="template"
                      [ngTemplateOutletContext]="{
                        $implicit: row.option,
                        selected: row.selected,
                        active: row.active,
                      }"
                    />
                  } @else {
                    @for (part of row.parts; track $index) {
                      @if (part.match) {
                        <mark class="nexa-listbox__match">{{ part.text }}</mark>
                      } @else {
                        <span>{{ part.text }}</span>
                      }
                    }
                    @if (row.option.description) {
                      <span class="nexa-listbox__option-description">{{ row.option.description }}</span>
                    }
                  }
                </span>
                @if (row.selected) {
                  <span class="nexa-listbox__check" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    >
                      <path [attr.d]="checkPath" />
                    </svg>
                  </span>
                }
              </div>
            }
          </div>
        }
      </div>
      <div class="nexa-listbox__status" role="status">{{ status() }}</div>
    </div>
  `,
})
export class NexaListboxPopup {
  readonly baseId = input.required<string>();
  readonly anchor = input.required<HTMLElement>();
  readonly options = input.required<readonly ListboxOption[]>();
  readonly values = input.required<readonly string[]>();
  readonly activeIndex = input.required<number>();
  readonly multiple = input(false);
  readonly size = input<InputSize>();
  readonly matchTriggerWidth = input(true);
  readonly status = input<string | null>(null);
  /** Text to highlight in the labels. */
  readonly query = input("");
  readonly optionTemplate = input<TemplateRef<unknown>>();
  readonly labelledBy = input<string>();
  readonly label = input<string>();
  readonly floating = input<FloatingOptions>({});

  /** The mouse moved over an option. */
  readonly activeChange = output<number>();
  readonly choose = output<number>();
  readonly dismiss = output<void>();

  protected readonly checkPath = LISTBOX_CHECK_ICON_PATH;
  private readonly document = inject(DOCUMENT);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>("panel");
  private byPointer = false;

  protected readonly className = computed(() =>
    getListboxClassName({ size: this.size(), matchTriggerWidth: this.matchTriggerWidth() }),
  );
  protected readonly attrs = computed(() =>
    getListboxAttributes(this.baseId(), { multiple: this.multiple(), labelledBy: this.labelledBy() }),
  );
  protected readonly groups = computed(() =>
    groupOptions(this.options()).map((group, i) => ({
      label: group.label,
      id: `${this.baseId()}-group-${i}`,
      rows: group.items.map(({ option, index }) => {
        const selected = this.values().includes(option.value);
        const active = index === this.activeIndex();
        return {
          option,
          index,
          selected,
          active,
          parts: splitMatch(option.label, this.query()),
          attrs: getOptionAttributes(this.baseId(), index, { selected, active, disabled: option.disabled }),
        };
      }),
    })),
  );

  constructor() {
    const doc = this.document;
    afterRenderEffect((onCleanup) => {
      const element = this.panel().nativeElement;
      const id = this.baseId();
      // "Portal": move the panel to <body>. Angular still owns the node.
      doc.body.appendChild(element);
      const closeLayer = openLayer(doc, {
        id,
        element,
        getInsideElements: () => [untracked(this.anchor)],
        onEscape: () => this.dismiss.emit(),
        onOutsidePress: () => this.dismiss.emit(),
      });
      onCleanup(() => {
        closeLayer();
        element.remove();
      });
    });
    afterRenderEffect((onCleanup) => {
      const own = this.floating();
      const options = {
        ...own,
        placement: own.placement ?? "bottom-start",
        offset: own.offset ?? 4,
      } as const;
      const floating = this.panel().nativeElement;
      onCleanup(
        positionFloating({
          reference: this.anchor(),
          floating,
          options,
          // Positioning can make the panel lower, which would hide the option again.
          onFirstPosition: () => this.showOption(untracked(this.activeIndex)),
        }),
      );
    });
    // Keep the highlighted option visible, but don't scroll under the mouse.
    afterRenderEffect(() => {
      const index = this.activeIndex();
      if (!this.byPointer) this.showOption(index);
      this.byPointer = false;
    });
  }

  private showOption(index: number): void {
    const option = this.document.getElementById(getOptionId(this.baseId(), index));
    if (option) scrollOptionIntoView(this.panel().nativeElement, option);
  }

  protected onPointerMove(event: PointerEvent, index: number, option: ListboxOption): void {
    // Scrolling with the keyboard moves options under a mouse that stands still.
    const still = event.movementX === 0 && event.movementY === 0;
    if (still || option.disabled || index === this.activeIndex()) return;
    this.byPointer = true;
    this.activeChange.emit(index);
  }
}

/** Everything the Select and Combobox fields have in common: inputs, forms and the open list. */
@Directive()
export abstract class NexaListboxField extends NexaFloatingInputs implements ControlValueAccessor, DoCheck {
  /** The choices. Use `group` on an option to put it under a heading. */
  readonly options = input<readonly ListboxOption[]>([]);
  readonly variant = input<InputVariant>();
  readonly size = input<InputSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Choose several values; `value` is then a list. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** With `multiple`: no more than this many can be chosen. */
  readonly maxSelected = input(undefined, { transform: optionalNumber });
  /** Close the list after a choice. Default: true for one value, false with `multiple`. */
  readonly closeOnSelect = input<boolean>();
  /** The list is as wide as the field. */
  readonly matchTriggerWidth = input(true, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  readonly loadingText = input("Loading…");
  readonly clearLabel = input("Clear");
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Id for the focusable element; generated when not given. */
  readonly inputId = input<string>();
  /** Name for plain HTML forms. One hidden input is rendered per chosen value. */
  readonly name = input<string>();

  /** The chosen value (string or null), or a list with `multiple`. Supports `[(value)]`. */
  // `any`, like Angular Material's select: the type depends on `multiple`, which a template can't express.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly value = model<any>(null);
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly checkPath = LISTBOX_CHECK_ICON_PATH;
  protected readonly chevronPath = LISTBOX_CHEVRON_ICON_PATH;
  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly baseId = createId("nexa-listbox-field");
  protected readonly ids = computed(() => {
    const ids = getSelectIds(this.baseId);
    return { ...ids, input: this.inputId() ?? ids.input };
  });
  protected readonly optionTemplate = contentChild(NexaOption);

  // State that comes from Angular forms rather than from inputs.
  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private onChange: (value: unknown) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly values = computed(() => toListboxValues(this.value()));
  protected readonly isRequired = computed(() => this.required() || this.controlRequired());
  private readonly group = inject(INPUT_GROUP, { optional: true });
  /** In an input group: its label, for a field without a name of its own. */
  protected readonly groupLabel = computed(() =>
    this.label() || this.ariaLabel() ? null : (this.group?.labelId() ?? null),
  );
  protected readonly field = computed<SelectOptions>(() =>
    getGroupedInputOptions(this.own(), this.group?.options()),
  );
  private readonly own = computed<SelectOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
    loading: this.loading(),
    clearable: this.clearable(),
    fullWidth: this.fullWidth(),
    multiple: this.multiple(),
  }));
  protected readonly parts = computed(() => ({
    label: !!this.label(),
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));
  protected readonly locked = computed(() => isSelectLocked(this.field()));
  protected readonly clearVisible = computed(() => isSelectClearVisible(this.field(), this.values()));
  protected readonly showError = computed(() => showsInputError(this.field(), this.parts()));

  constructor() {
    super();
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  /** Stores a change made by the user. */
  protected setValues(next: readonly string[]): void {
    if (next === this.values()) return;
    const value = this.multiple() ? [...next] : (next[0] ?? null);
    this.value.set(value);
    this.onChange(value);
  }

  // ControlValueAccessor: how Angular forms talk to this component.
  writeValue(value: unknown): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
