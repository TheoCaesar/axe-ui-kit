import { Directive, booleanAttribute, computed, input, signal } from "@angular/core";
import {
  createId,
  getInputIds,
  getInputNativeAttributes,
  showsInputError,
  type InputOptions,
  type InputSize,
  type InputVariant,
} from "@nexa-ui/core";
import { NexaFormControl } from "./form-control";

/** The label above a field, for in the template of a class that extends NexaField. */
export const FIELD_LABEL = `
  @if (label()) {
    <label class="nexa-input__label" [id]="ids().label" [attr.for]="ids().input">
      {{ label() }}
      @if (field().required) {
        <span class="nexa-input__required" aria-hidden="true">*</span>
      }
    </label>
  }
`;

/** The helper or error text below it. */
export const FIELD_FOOTER = `
  @if (showError()) {
    <div class="nexa-input__footer">
      <p class="nexa-input__error" [id]="ids().error">{{ shownError() }}</p>
    </div>
  } @else if (helperText()) {
    <div class="nexa-input__footer">
      <p class="nexa-input__helper" [id]="ids().helper">{{ helperText() }}</p>
    </div>
  }
`;

/** What every field with a label, a helper text and an error text has in common. */
@Directive()
export abstract class NexaField extends NexaFormControl {
  readonly size = input<InputSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Extra ids for aria-describedby. */
  readonly ariaDescribedBy = input<string>();
  /** Id for the native field; generated when not given. */
  readonly inputId = input<string>();
  /** Name for plain HTML forms. */
  readonly name = input<string>();

  /** An error the field found by itself, such as a file that is too big. */
  protected readonly refusal = signal("");
  private readonly baseId = createId("nexa-field");

  protected readonly ids = computed(() => {
    const ids = getInputIds(this.baseId);
    return { ...ids, input: this.inputId() ?? ids.input };
  });
  protected readonly field = computed<InputOptions>(() => ({
    size: this.size(),
    disabled: this.disabled() || this.formDisabled(),
    required: this.required() || this.controlRequired(),
    invalid: this.invalid() || this.controlInvalid() || !!this.refusal(),
    ...this.getFieldOptions(),
  }));
  protected readonly shownError = computed(() => this.refusal() || this.errorText());
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.shownError(),
    count: this.hasCount(),
  }));
  protected readonly native = computed(() =>
    getInputNativeAttributes(this.field(), this.ids(), this.parts()),
  );
  protected readonly describedBy = computed(
    () => [this.native()["aria-describedby"], this.ariaDescribedBy()].filter(Boolean).join(" ") || null,
  );
  protected readonly showError = computed(() => showsInputError(this.field(), this.parts()));
  /** Can't be changed. */
  protected readonly locked = computed(() => !!this.field().disabled || !!this.field().readOnly);

  /** Options that only some fields have. */
  protected getFieldOptions(): Partial<InputOptions> {
    return {};
  }
  protected hasCount(): boolean {
    return false;
  }
}

/** A field that looks like an Input. */
@Directive()
export abstract class NexaBoxField extends NexaField {
  readonly variant = input<InputVariant>();
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>();

  protected override getFieldOptions(): Partial<InputOptions> {
    return { variant: this.variant(), readOnly: this.readOnly(), fullWidth: this.fullWidth() };
  }
}
