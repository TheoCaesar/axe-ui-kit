import { Directive, booleanAttribute, computed, input } from "@angular/core";
import type { FinanceVariant } from "@nexa-ui/core";
import { NexaBoxField } from "../utils/field";

/** A switch with a third state: not given. */
export const optionalBoolean = (value: unknown): boolean | undefined =>
  value === undefined || value === null ? undefined : booleanAttribute(value);

/** The box that most of these have around them. */
@Directive()
export abstract class NexaFinanceBox {
  /** "filled": a soft colour. "elevated": white with a shadow. "plain": only the content. */
  readonly variant = input<FinanceVariant>();
  /** A thin line around it. */
  readonly bordered = input(false, { transform: booleanAttribute });
}

/**
 * A field that is made of another field of the kit. The outer one talks to the form, the inner one draws.
 * Only used inside the kit.
 */
@Directive({
  host: {
    class: "nexa-finance-field",
    "[class.nexa-finance-field--full-width]": "fullWidth()",
    "(focusout)": "onTouched()",
  },
})
export abstract class NexaWrappedField extends NexaBoxField {
  protected readonly isInvalid = computed(() => !!this.field().invalid);
  protected readonly isDisabled = computed(() => !!this.field().disabled);
  protected readonly isRequired = computed(() => !!this.field().required);
  protected readonly shownLabel = computed(() => this.label() ?? this.getDefaultLabel());

  /** For a field that has a name of its own, such as "To". */
  protected getDefaultLabel(): string | undefined {
    return undefined;
  }
}

/** What such a field gives to the one inside. The texts below it are in INNER_ERROR, because some make those themselves. */
export const INNER_FIELD = `
  fullWidth
  [label]="shownLabel()"
  [ariaLabel]="ariaLabel()"
  [inputId]="inputId()"
  [name]="name()"
  [size]="size()"
  [variant]="variant()"
  [readOnly]="readOnly()"
  [disabled]="isDisabled()"
  [required]="isRequired()"
`;
export const INNER_ERROR = `[helperText]="helperText()" [invalid]="isInvalid()" [errorText]="shownError()"`;
