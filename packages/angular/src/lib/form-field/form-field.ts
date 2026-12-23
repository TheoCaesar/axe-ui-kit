import {
  Component,
  DestroyRef,
  Directive,
  type DoCheck,
  ElementRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from "@angular/core";
import { type AbstractControl, NgControl, Validators } from "@angular/forms";
import {
  createId,
  getFormFieldClassName,
  getFormFieldControlAttributes,
  getFormFieldErrorText,
  getFormFieldIds,
  getFormFieldRootAttributes,
  showsFormFieldError,
  type FormFieldErrors,
  type FormFieldOptions,
  type FormFieldOrientation,
  type FormFieldSize,
} from "@nexa-ui/core";

/**
 * Goes on the control inside a <nexa-form-field>. Links it to the label and the
 * texts, and tells the field what Angular forms know about it.
 */
@Directive({
  selector: "[nexaFormFieldControl]",
  host: {
    "[id]": "field.controlId()",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "[attr.required]": "field.isRequired() ? '' : null",
    "[attr.aria-invalid]": "field.control()['aria-invalid'] ?? null",
    "[attr.aria-describedby]": "field.control()['aria-describedby'] ?? null",
  },
})
export class NexaFormFieldControl implements DoCheck {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly field = inject(NexaFormField);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private control: AbstractControl | null = null;
  private subscription: { unsubscribe(): void } | null = null;
  private readonly formDisabled = signal(false);
  private readonly formRequired = signal(false);
  /** An id you gave the element yourself. */
  readonly ownId = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.id;
  readonly errors = signal<FormFieldErrors>(null);
  readonly showsErrors = signal(false);

  readonly isDisabled = computed(() => this.disabled() || this.field.disabled() || this.formDisabled());
  readonly isRequired = computed(() => this.required() || this.formRequired());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  /** The form can put another control here at any time. */
  ngDoCheck(): void {
    const control = this.ngControl?.control;
    if (control && control !== this.control) {
      this.control = control;
      this.subscription?.unsubscribe();
      // Also hears about changes made in code, such as setValue() after a request.
      this.subscription = control.events.subscribe(() => this.update(control));
    }
    if (control) this.update(control);
  }

  private update(control: AbstractControl): void {
    this.formDisabled.set(control.disabled);
    this.formRequired.set(control.hasValidator(Validators.required));
    this.errors.set(control.errors);
    // Like Material: only complain after the user has been there.
    this.showsErrors.set(control.invalid && (control.touched || control.dirty));
  }
}

/**
 * A label, a hint and an error around any control:
 *
 *   <nexa-form-field label="Email" [errorTexts]="{ required: 'Fill in your email' }">
 *     <input nexaFormFieldControl type="email" [formControl]="email" />
 *   </nexa-form-field>
 *
 * With Angular forms it turns red by itself and picks the text that belongs to
 * the error. The kit's own fields have this built in and don't need it.
 */
@Component({
  selector: "nexa-form-field",
  host: {
    "[class]": "className()",
    "[attr.role]": "root().role ?? null",
    "[attr.aria-labelledby]": "root()['aria-labelledby'] ?? null",
    "[attr.aria-describedby]": "root()['aria-describedby'] ?? null",
    "[attr.aria-disabled]": "root()['aria-disabled'] ?? null",
  },
  template: `
    @if (label()) {
      @if (group()) {
        <span class="nexa-form-field__label" [id]="ids().label">
          {{ label() }}
          @if (isRequired()) {
            <span class="nexa-form-field__required" aria-hidden="true">*</span>
          } @else if (optionalText()) {
            <span class="nexa-form-field__optional">{{ optionalText() }}</span>
          }
        </span>
      } @else {
        <label class="nexa-form-field__label" [id]="ids().label" [attr.for]="controlId()">
          {{ label() }}
          @if (isRequired()) {
            <span class="nexa-form-field__required" aria-hidden="true">*</span>
          } @else if (optionalText()) {
            <span class="nexa-form-field__optional">{{ optionalText() }}</span>
          }
        </label>
      }
    }
    <div class="nexa-form-field__main">
      <div class="nexa-form-field__control"><ng-content /></div>
      @if (showError()) {
        <p class="nexa-form-field__error" [id]="ids().error">{{ shownError() }}</p>
      } @else if (helperText()) {
        <p class="nexa-form-field__helper" [id]="ids().helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class NexaFormField {
  readonly size = input<FormFieldSize>();
  /** "horizontal" puts the label next to the control. */
  readonly orientation = input<FormFieldOrientation>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Hides the label from view. Screen readers still read it. */
  readonly hideLabel = input(false, { transform: booleanAttribute });
  /** For several controls that belong together, such as day, month and year. */
  readonly group = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  /** A text per validator: `{ required: "Fill this in", email: "This is not an email address" }`. */
  readonly errorTexts = input<Readonly<Record<string, string>>>();
  /** Shown after the label when the field is not required, such as "(optional)". */
  readonly optionalText = input<string>();

  private readonly child = contentChild(NexaFormFieldControl);
  protected readonly ids = signal(getFormFieldIds(createId("nexa-form-field"))).asReadonly();
  readonly controlId = computed(() => this.child()?.ownId || this.ids().control);
  readonly isRequired = computed(() => this.required() || !!this.child()?.isRequired());

  private readonly options = computed<FormFieldOptions>(() => ({
    size: this.size(),
    orientation: this.orientation(),
    disabled: this.disabled() || !!this.child()?.isDisabled(),
    required: this.isRequired(),
    invalid: this.invalid() || !!this.child()?.showsErrors(),
    fullWidth: this.fullWidth(),
    hideLabel: this.hideLabel(),
    group: this.group(),
  }));
  protected readonly shownError = computed(
    () => getFormFieldErrorText(this.child()?.errors(), this.errorTexts()) ?? this.errorText(),
  );
  private readonly parts = computed(() => ({
    label: !!this.label(),
    helperText: !!this.helperText(),
    errorText: !!this.shownError(),
  }));
  protected readonly className = computed(() => getFormFieldClassName(this.options()));
  protected readonly showError = computed(() => showsFormFieldError(this.options(), this.parts()));
  protected readonly root = computed(() =>
    getFormFieldRootAttributes(this.options(), this.ids(), this.parts()),
  );
  /** @internal */
  readonly control = computed(() => getFormFieldControlAttributes(this.options(), this.ids(), this.parts()));
}

/** Everything needed for form fields, for one `imports` entry. */
export const NEXA_FORM_FIELD = [NexaFormField, NexaFormFieldControl] as const;
