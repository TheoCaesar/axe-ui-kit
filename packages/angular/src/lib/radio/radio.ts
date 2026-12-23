import {
  Component,
  type DoCheck,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
} from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";
import {
  createId,
  getRadioClassName,
  getRadioGroupAttributes,
  getRadioGroupClassName,
  getRadioGroupIds,
  getRadioIds,
  getRadioInputAttributes,
  isRadioGroupLocked,
  shouldBlockRadioKey,
  showsRadioGroupError,
  type RadioGroupOptions,
  type RadioLabelPosition,
  type RadioOrientation,
  type RadioSize,
  type RadioVariant,
} from "@nexa-ui/core";

/**
 * A set of options where exactly one can be chosen.
 *
 *   <nexa-radio-group label="Shipping" [(value)]="shipping">
 *     <nexa-radio value="standard">Standard</nexa-radio>
 *     <nexa-radio value="express" description="1–2 business days">Express</nexa-radio>
 *   </nexa-radio-group>
 *
 * Works with `[formControl]`, `formControlName` and `[(ngModel)]` too. The
 * group turns red once the control is invalid and touched.
 */
@Component({
  selector: "nexa-radio-group",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role",
    "[attr.aria-orientation]": "attrs()['aria-orientation']",
    "[attr.aria-labelledby]": "attrs()['aria-labelledby'] ?? null",
    "[attr.aria-describedby]": "attrs()['aria-describedby'] ?? null",
    "[attr.aria-required]": "attrs()['aria-required'] ?? null",
    "[attr.aria-invalid]": "attrs()['aria-invalid'] ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.aria-readonly]": "attrs()['aria-readonly'] ?? null",
    "(keydown)": "onKeyDown($event)",
    "(focusout)": "onTouched()",
  },
  template: `
    @if (label()) {
      <span class="nexa-radio-group__label" [id]="ids.label">
        {{ label() }}
        @if (isRequired()) {
          <span class="nexa-radio-group__required" aria-hidden="true">*</span>
        }
      </span>
    }
    <div class="nexa-radio-group__items"><ng-content /></div>
    @if (showError()) {
      <p class="nexa-radio-group__error" [id]="ids.error">{{ errorText() }}</p>
    } @else if (helperText()) {
      <p class="nexa-radio-group__helper" [id]="ids.helper">{{ helperText() }}</p>
    }
  `,
})
export class NexaRadioGroup implements ControlValueAccessor, DoCheck {
  readonly variant = input<RadioVariant>();
  readonly size = input<RadioSize>();
  readonly orientation = input<RadioOrientation>();
  readonly labelPosition = input<RadioLabelPosition>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Visible label of the group. Without it, put an `aria-label` on the element. */
  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while invalid. */
  readonly errorText = input<string>();
  /** Shared native `name` of the radios. Generated when not given. */
  readonly name = input<string>();

  /** The selected value, or null. Supports `[(value)]`. */
  readonly value = model<string | null>(null);

  /** @internal */
  readonly baseId = createId("nexa-radio-group");
  protected readonly ids = getRadioGroupIds(this.baseId);

  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  /** @internal */
  readonly options = computed<RadioGroupOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    orientation: this.orientation(),
    labelPosition: this.labelPosition(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
  }));
  /** @internal */
  readonly resolvedName = computed(() => this.name() ?? this.baseId);

  private readonly parts = computed(() => ({
    label: !!this.label(),
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));
  protected readonly className = computed(() => getRadioGroupClassName(this.options()));
  protected readonly attrs = computed(() => getRadioGroupAttributes(this.options(), this.ids, this.parts()));
  protected readonly showError = computed(() => showsRadioGroupError(this.options(), this.parts()));

  private onChange: (value: string | null) => void = () => {};
  /** @internal */
  onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  /** Selects a value as a user would (does nothing while disabled or read-only). */
  select(value: string): void {
    if (isRadioGroupLocked(this.options())) return;
    this.value.set(value);
    this.onChange(value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    // Read-only: stop the browser from moving the selection with arrow keys or Space.
    if (shouldBlockRadioKey(event.key, this.options())) event.preventDefault();
  }

  // ControlValueAccessor
  writeValue(value: unknown): void {
    this.value.set(value == null ? null : String(value));
  }
  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}

/** One option of a `<nexa-radio-group>`. The label is the projected content. */
@Component({
  selector: "nexa-radio",
  host: { "[class]": "className()" },
  template: `
    <label class="nexa-radio__main">
      <span class="nexa-radio__control">
        <input
          class="nexa-radio__input"
          type="radio"
          [id]="attrs().id"
          [attr.name]="attrs().name"
          [value]="attrs().value"
          [checked]="attrs().checked"
          [disabled]="attrs().disabled"
          [required]="attrs().required"
          [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
          (click)="onClick($event)"
          (change)="group.select(value())"
        />
        <span class="nexa-radio__circle" aria-hidden="true"></span>
      </span>
      <span class="nexa-radio__label"><ng-content /></span>
    </label>
    @if (description()) {
      <p class="nexa-radio__description" [id]="ids().description">{{ description() }}</p>
    }
  `,
})
export class NexaRadio {
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Smaller text under the label, read as the radio's description. */
  readonly description = input<string>();

  protected readonly group = inject(NexaRadioGroup);

  private readonly item = computed(() => ({
    value: this.value(),
    selected: this.group.value(),
    disabled: this.disabled(),
    name: this.group.resolvedName(),
  }));
  protected readonly ids = computed(() => getRadioIds(this.group.baseId, this.value()));
  protected readonly className = computed(() => getRadioClassName(this.group.options(), this.item()));
  protected readonly attrs = computed(() =>
    getRadioInputAttributes(this.group.options(), this.item(), this.ids(), {
      description: !!this.description(),
    }),
  );

  protected onClick(event: MouseEvent): void {
    // Read-only: cancel the native check.
    if (isRadioGroupLocked(this.group.options())) event.preventDefault();
  }
}

/** Everything needed for radio groups, for one `imports` entry. */
export const NEXA_RADIO = [NexaRadioGroup, NexaRadio] as const;
