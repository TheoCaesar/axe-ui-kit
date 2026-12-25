import {
  Component,
  type DoCheck,
  type ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";
import {
  createId,
  getGroupedInputOptions,
  getInputClassName,
  getInputCountText,
  getInputIds,
  getInputKeyAction,
  getInputNativeAttributes,
  isInputClearVisible,
  showsInputError,
  type InputOptions,
  type InputSize,
  type InputVariant,
} from "@nexa-ui/core";
import { INPUT_GROUP } from "../input-group/context";

/**
 * Text field. Works three ways:
 *
 *   <nexa-input label="Email" [(value)]="email" />                 plain two-way binding
 *   <nexa-input label="Email" [formControl]="emailCtrl" />         reactive forms
 *   <nexa-input label="Email" name="email" [(ngModel)]="email" />  template-driven forms
 *
 * With forms, the field turns red by itself once the control is invalid and
 * touched (or dirty), and shows a required marker when the control has
 * Validators.required.
 *
 * Projected slots: put `nexaPrefix` / `nexaSuffix` on any element.
 *   <nexa-input label="Price"><span nexaPrefix>$</span></nexa-input>
 */
@Component({
  selector: "nexa-input",
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <label class="nexa-input__label" [id]="ids.label" [for]="resolvedInputId()">
        {{ label() }}
        @if (options().required) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </label>
    }
    <div class="nexa-input__control">
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <input
        #native
        class="nexa-input__native"
        [id]="resolvedInputId()"
        [attr.type]="type()"
        [value]="value()"
        [disabled]="nativeAttrs().disabled"
        [readOnly]="nativeAttrs().readOnly"
        [required]="nativeAttrs().required"
        [attr.aria-invalid]="nativeAttrs()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-busy]="nativeAttrs()['aria-busy'] ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.placeholder]="placeholder() ?? null"
        [attr.name]="name() ?? null"
        [attr.autocomplete]="autocomplete() ?? null"
        [attr.inputmode]="inputMode() ?? null"
        [attr.maxlength]="maxLength() ?? null"
        [attr.spellcheck]="spellcheck() ?? null"
        [attr.autocapitalize]="autocapitalize() ?? null"
        (input)="onInput($event)"
        (keydown)="onKeyDown($event)"
        (blur)="onTouched()"
      />
      @if (loading()) {
        <span class="nexa-input__spinner" aria-hidden="true"></span>
      }
      @if (clearVisible()) {
        <button type="button" class="nexa-input__clear" [attr.aria-label]="clearLabel()" (click)="clear()">
          <span aria-hidden="true">×</span>
        </button>
      }
      <span class="nexa-input__suffix"><ng-content select="[nexaSuffix]" /></span>
    </div>
    @if (helperText() || showError() || countText() !== null) {
      <div class="nexa-input__footer">
        @if (showError()) {
          <p class="nexa-input__error" [id]="ids.error">{{ errorText() }}</p>
        } @else if (helperText()) {
          <p class="nexa-input__helper" [id]="ids.helper">{{ helperText() }}</p>
        }
        @if (countText() !== null) {
          <span class="nexa-input__count" [id]="ids.count">{{ countText() }}</span>
        }
      </div>
    }
  `,
})
export class NexaInput implements ControlValueAccessor, DoCheck {
  readonly variant = input<InputVariant>();
  readonly size = input<InputSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  readonly clearLabel = input("Clear");

  // Passed through to the native <input>.
  readonly type = input("text");
  readonly placeholder = input<string>();
  readonly name = input<string>();
  readonly autocomplete = input<string>();
  readonly inputMode = input<string>();
  readonly maxLength = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null || v === "" ? undefined : numberAttribute(v)),
  });
  readonly spellcheck = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null ? undefined : booleanAttribute(v)),
  });
  readonly autocapitalize = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Extra ids for aria-describedby, added after the helper/error/count ids. */
  readonly ariaDescribedBy = input<string>();
  /**
   * Id for the native <input>; generated when not given. (Not called "id",
   * because a static id attribute would also land on the <nexa-input> host.)
   */
  readonly inputId = input<string>();

  /** The text. Supports `[(value)]`. */
  readonly value = model("");
  /** Emitted after the clear button or Escape emptied the field. */
  readonly cleared = output<void>();

  protected readonly ids = getInputIds(createId("nexa-input"));
  private readonly group = inject(INPUT_GROUP, { optional: true });
  /** The label of an input group belongs to the field that has no name of its own. */
  private readonly named = computed(() =>
    this.label() || this.ariaLabel() || this.inputId() ? null : this.group,
  );
  protected readonly resolvedInputId = computed(
    () => this.inputId() ?? this.named()?.inputId ?? this.ids.input,
  );

  // State that comes from Angular forms rather than from inputs.
  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>("native");

  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  protected readonly options = computed<InputOptions>(() =>
    getGroupedInputOptions(this.own(), this.group?.options()),
  );
  private readonly own = computed<InputOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
    loading: this.loading(),
    clearable: this.clearable(),
    showCount: this.showCount(),
    fullWidth: this.fullWidth(),
  }));

  protected readonly countText = computed(() =>
    this.showCount() ? getInputCountText(this.value(), this.maxLength()) : null,
  );
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
    count: this.countText() !== null,
  }));

  protected readonly className = computed(() => getInputClassName(this.options()));
  protected readonly nativeAttrs = computed(() =>
    getInputNativeAttributes(this.options(), { ...this.ids, input: this.resolvedInputId() }, this.parts()),
  );
  protected readonly describedBy = computed(
    () =>
      [this.nativeAttrs()["aria-describedby"], this.named()?.describedBy(), this.ariaDescribedBy()]
        .filter(Boolean)
        .join(" ") || null,
  );
  protected readonly showError = computed(() => showsInputError(this.options(), this.parts()));
  protected readonly clearVisible = computed(() => isInputClearVisible(this.options(), this.value()));

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    // Registering ourselves (instead of providing NG_VALUE_ACCESSOR) gives us
    // access to the control, so we can read its validity. Angular Material does the same.
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  /** Runs on every change detection pass: picks up touched/dirty/validity changes of the form control. */
  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  /** Moves focus to the native input. */
  focus(): void {
    this.nativeInput().nativeElement.focus();
  }

  /** Empties the field, notifies forms and listeners, and keeps focus in the field. */
  clear(): void {
    this.setValue("");
    this.cleared.emit();
    this.focus();
  }

  protected onInput(event: Event): void {
    this.setValue((event.target as HTMLInputElement).value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (getInputKeyAction(event.key, this.options(), this.value()) === "clear") {
      event.preventDefault();
      this.clear();
    }
  }

  private setValue(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  // ControlValueAccessor: how Angular forms talk to this component.
  writeValue(value: unknown): void {
    this.value.set(value == null ? "" : String(value));
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
