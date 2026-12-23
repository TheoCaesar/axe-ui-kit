import {
  Component,
  type DoCheck,
  type ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";
import {
  createId,
  getCheckboxClassName,
  getCheckboxDataState,
  getCheckboxIds,
  getCheckboxInputAttributes,
  getNextCheckedState,
  isCheckboxLocked,
  showsCheckboxError,
  type CheckboxLabelPosition,
  type CheckboxOptions,
  type CheckboxSize,
  type CheckboxVariant,
  type CheckedState,
} from "@nexa-ui/core";

/**
 * Checkbox with label (the projected content), helper/error text and an
 * indeterminate state.
 *
 *   <nexa-checkbox [(checked)]="agree">I agree</nexa-checkbox>
 *   <nexa-checkbox [formControl]="agreeCtrl">I agree</nexa-checkbox>
 *   <nexa-checkbox [checked]="'indeterminate'">Select all</nexa-checkbox>
 *
 * With forms, the value is `true`/`false` (a written `"indeterminate"` shows
 * the mixed state), and the box turns red once the control is invalid and
 * touched, for example with Validators.requiredTrue.
 */
@Component({
  selector: "nexa-checkbox",
  host: {
    "[class]": "className()",
    "[attr.data-state]": "dataState()",
  },
  template: `
    <label class="nexa-checkbox__main">
      <span class="nexa-checkbox__control">
        <input
          #native
          class="nexa-checkbox__input"
          type="checkbox"
          [id]="attrs().id"
          [checked]="attrs().checked"
          [indeterminate]="attrs().indeterminate"
          [disabled]="attrs().disabled"
          [required]="attrs().required"
          [attr.aria-checked]="attrs()['aria-checked'] ?? null"
          [attr.aria-readonly]="attrs()['aria-readonly'] ?? null"
          [attr.aria-invalid]="attrs()['aria-invalid'] ?? null"
          [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.name]="name() ?? null"
          [attr.value]="value() ?? null"
          (click)="onClick($event)"
          (change)="onToggle()"
          (blur)="onTouched()"
        />
        <span class="nexa-checkbox__box" aria-hidden="true">
          <svg class="nexa-checkbox__icon nexa-checkbox__icon--check" viewBox="0 0 16 16">
            <path
              d="M3.5 8.5l3 3 6-7"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg class="nexa-checkbox__icon nexa-checkbox__icon--dash" viewBox="0 0 16 16">
            <path d="M4 8h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </span>
      </span>
      <span class="nexa-checkbox__label"
        ><ng-content />
        @if (isRequired()) {
          <span class="nexa-checkbox__required" aria-hidden="true">*</span>
        }
      </span>
    </label>
    @if (showError()) {
      <p class="nexa-checkbox__error" [id]="ids.error">{{ errorText() }}</p>
    } @else if (helperText()) {
      <p class="nexa-checkbox__helper" [id]="ids.helper">{{ helperText() }}</p>
    }
  `,
})
export class NexaCheckbox implements ControlValueAccessor, DoCheck {
  readonly variant = input<CheckboxVariant>();
  readonly size = input<CheckboxSize>();
  readonly labelPosition = input<CheckboxLabelPosition>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly helperText = input<string>();
  /** Shown instead of the helper text while invalid. */
  readonly errorText = input<string>();
  /** Native `name`, for plain HTML form submission. */
  readonly name = input<string>();
  /** Native `value`, submitted when checked. */
  readonly value = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Id for the native checkbox; generated when not given. */
  readonly inputId = input<string>();

  /** `true`, `false` or `"indeterminate"`. Supports `[(checked)]`. */
  readonly checked = model<CheckedState>(false);

  protected readonly ids = getCheckboxIds(createId("nexa-checkbox"));

  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>("native");

  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  protected readonly options = computed<CheckboxOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    labelPosition: this.labelPosition(),
    checked: this.checked(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
  }));
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));

  protected readonly className = computed(() => getCheckboxClassName(this.options()));
  protected readonly dataState = computed(() => getCheckboxDataState(this.checked()));
  protected readonly attrs = computed(() =>
    getCheckboxInputAttributes(
      this.options(),
      { ...this.ids, input: this.inputId() ?? this.ids.input },
      this.parts(),
    ),
  );
  protected readonly showError = computed(() => showsCheckboxError(this.options(), this.parts()));

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    const c = control.control;
    this.controlRequired.set(
      !!c && (c.hasValidator(Validators.required) || c.hasValidator(Validators.requiredTrue)),
    );
  }

  focus(): void {
    this.nativeInput().nativeElement.focus();
  }

  /** Flips the state as a user click would (indeterminate → checked). */
  toggle(): void {
    if (isCheckboxLocked(this.options())) return;
    const next = getNextCheckedState(this.checked());
    this.checked.set(next);
    this.onChange(next);
  }

  protected onClick(event: MouseEvent): void {
    // Read-only checkboxes stay focusable; cancelling the click stops the native toggle.
    if (isCheckboxLocked(this.options())) event.preventDefault();
  }

  protected onToggle(): void {
    this.toggle();
  }

  // ControlValueAccessor
  writeValue(value: unknown): void {
    this.checked.set(value === "indeterminate" ? "indeterminate" : !!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
