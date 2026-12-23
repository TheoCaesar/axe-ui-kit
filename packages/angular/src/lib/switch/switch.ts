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
  getSwitchClassName,
  getSwitchDataState,
  getSwitchIds,
  getSwitchInputAttributes,
  getSwitchKeyAction,
  isSwitchLocked,
  showsSwitchError,
  type SwitchColor,
  type SwitchLabelPosition,
  type SwitchOptions,
  type SwitchSize,
} from "@nexa-ui/core";

/**
 * On/off switch for settings that apply immediately. The label is the projected content.
 *
 *   <nexa-switch [(checked)]="wifi">Wi-Fi</nexa-switch>
 *   <nexa-switch [formControl]="wifiCtrl">Wi-Fi</nexa-switch>
 *
 * With forms the value is `true`/`false`; the switch turns red once the
 * control is invalid and touched (e.g. Validators.requiredTrue).
 */
@Component({
  selector: "nexa-switch",
  host: {
    "[class]": "className()",
    "[attr.data-state]": "dataState()",
  },
  template: `
    <label class="nexa-switch__main">
      <span class="nexa-switch__control">
        <input
          #native
          class="nexa-switch__input"
          type="checkbox"
          role="switch"
          [id]="attrs().id"
          [checked]="attrs().checked"
          [disabled]="attrs().disabled"
          [required]="attrs().required"
          [attr.aria-checked]="attrs()['aria-checked']"
          [attr.aria-readonly]="attrs()['aria-readonly'] ?? null"
          [attr.aria-invalid]="attrs()['aria-invalid'] ?? null"
          [attr.aria-busy]="attrs()['aria-busy'] ?? null"
          [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.name]="name() ?? null"
          [attr.value]="value() ?? null"
          (click)="onClick($event)"
          (change)="toggle()"
          (keydown)="onKeyDown($event)"
          (blur)="onTouched()"
        />
        <span class="nexa-switch__track" aria-hidden="true">
          <span class="nexa-switch__thumb">
            <svg class="nexa-switch__icon nexa-switch__icon--on" viewBox="0 0 16 16">
              <path
                d="M3.5 8.5l3 3 6-7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <svg class="nexa-switch__icon nexa-switch__icon--off" viewBox="0 0 16 16">
              <path
                d="M4.5 4.5l7 7m0-7l-7 7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
              />
            </svg>
            <span class="nexa-switch__spinner"></span>
          </span>
        </span>
      </span>
      <span class="nexa-switch__label"
        ><ng-content />
        @if (isRequired()) {
          <span class="nexa-switch__required" aria-hidden="true">*</span>
        }
      </span>
    </label>
    @if (showError()) {
      <p class="nexa-switch__error" [id]="ids.error">{{ errorText() }}</p>
    } @else if (helperText()) {
      <p class="nexa-switch__helper" [id]="ids.helper">{{ helperText() }}</p>
    }
  `,
})
export class NexaSwitch implements ControlValueAccessor, DoCheck {
  readonly size = input<SwitchSize>();
  readonly color = input<SwitchColor>();
  readonly labelPosition = input<SwitchLabelPosition>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Spinner in the thumb; toggling is blocked (e.g. while saving). */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Check / cross icons in the thumb. */
  readonly showIcons = input(false, { transform: booleanAttribute });
  readonly helperText = input<string>();
  /** Shown instead of the helper text while invalid. */
  readonly errorText = input<string>();
  /** Native `name`, for plain HTML form submission. */
  readonly name = input<string>();
  /** Native `value`, submitted when on. */
  readonly value = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Id for the native input; generated when not given. */
  readonly inputId = input<string>();

  /** On or off. Supports `[(checked)]`. */
  readonly checked = model(false);

  protected readonly ids = getSwitchIds(createId("nexa-switch"));

  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>("native");

  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  protected readonly options = computed<SwitchOptions>(() => ({
    size: this.size(),
    color: this.color(),
    labelPosition: this.labelPosition(),
    checked: this.checked(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
    loading: this.loading(),
    showIcons: this.showIcons(),
  }));
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));

  protected readonly className = computed(() => getSwitchClassName(this.options()));
  protected readonly dataState = computed(() => getSwitchDataState(this.checked()));
  protected readonly attrs = computed(() =>
    getSwitchInputAttributes(
      this.options(),
      { ...this.ids, input: this.inputId() ?? this.ids.input },
      this.parts(),
    ),
  );
  protected readonly showError = computed(() => showsSwitchError(this.options(), this.parts()));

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

  /** Flips the state as a user would (does nothing while locked). */
  toggle(): void {
    if (isSwitchLocked(this.options())) return;
    const next = !this.checked();
    this.checked.set(next);
    this.onChange(next);
  }

  protected onClick(event: MouseEvent): void {
    // Read-only and loading switches stay focusable; cancelling the click stops the native toggle.
    if (isSwitchLocked(this.options())) event.preventDefault();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (getSwitchKeyAction(event.key) !== "toggle") return;
    event.preventDefault();
    this.toggle();
  }

  // ControlValueAccessor
  writeValue(value: unknown): void {
    this.checked.set(!!value);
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
