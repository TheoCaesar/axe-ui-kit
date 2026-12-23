import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless FormField: a label, a hint and an error around any control. The
 * kit's own fields (Input, Select, …) have these built in; this is for a plain
 * <input>, a component of another library, or several controls together.
 *
 * Anatomy:
 *
 *   div.nexa-form-field                       role="group" with `group`
 *     label.nexa-form-field__label            linked with for/id; a span with `group`
 *       span.nexa-form-field__required        "*"
 *       span.nexa-form-field__optional        "(optional)"
 *     div.nexa-form-field__main
 *       div.nexa-form-field__control          your control
 *       p.nexa-form-field__error              while invalid
 *       p.nexa-form-field__helper             otherwise
 *
 * The control gets the id of the label and an aria-describedby that names the
 * text that is visible, so a screen reader reads both with the control.
 */

export const FORM_FIELD_SIZES = ["sm", "md", "lg"] as const;
export const FORM_FIELD_ORIENTATIONS = ["vertical", "horizontal"] as const;

export type FormFieldSize = (typeof FORM_FIELD_SIZES)[number];
export type FormFieldOrientation = (typeof FORM_FIELD_ORIENTATIONS)[number];

export interface FormFieldOptions {
  size?: FormFieldSize;
  /** "horizontal" puts the label next to the control. On a narrow screen it goes back on top. */
  orientation?: FormFieldOrientation;
  disabled?: boolean;
  required?: boolean;
  /** Error state: red border, and the error text replaces the helper text. */
  invalid?: boolean;
  fullWidth?: boolean;
  /** Hides the label from view. Screen readers still read it. */
  hideLabel?: boolean;
  /** For several controls that belong together, such as day, month and year. */
  group?: boolean;
}

export type ResolvedFormFieldOptions = Required<FormFieldOptions>;

export const FORM_FIELD_DEFAULTS: ResolvedFormFieldOptions = {
  size: "md",
  orientation: "vertical",
  disabled: false,
  required: false,
  invalid: false,
  fullWidth: false,
  hideLabel: false,
  group: false,
};

export const FORM_FIELD_CLASS = "nexa-form-field";

export function resolveFormFieldOptions(options: FormFieldOptions = {}): ResolvedFormFieldOptions {
  return resolveOptions(FORM_FIELD_DEFAULTS, options);
}

export function getFormFieldClassName(options: FormFieldOptions = {}): string {
  const o = resolveFormFieldOptions(options);
  return cx(
    FORM_FIELD_CLASS,
    `${FORM_FIELD_CLASS}--${o.size}`,
    `${FORM_FIELD_CLASS}--${o.orientation}`,
    o.disabled && `${FORM_FIELD_CLASS}--disabled`,
    o.invalid && `${FORM_FIELD_CLASS}--invalid`,
    o.fullWidth && `${FORM_FIELD_CLASS}--full-width`,
    o.hideLabel && `${FORM_FIELD_CLASS}--hide-label`,
  );
}

export interface FormFieldIds {
  control: string;
  label: string;
  helper: string;
  error: string;
}

export function getFormFieldIds(baseId: string): FormFieldIds {
  return {
    control: `${baseId}-control`,
    label: `${baseId}-label`,
    helper: `${baseId}-helper`,
    error: `${baseId}-error`,
  };
}

/** Which optional parts are rendered. */
export interface FormFieldParts {
  label?: boolean;
  helperText?: boolean;
  errorText?: boolean;
}

/** True when the error text (not the helper text) should be rendered. */
export function showsFormFieldError(options: FormFieldOptions, parts: FormFieldParts): boolean {
  return !!options.invalid && !!parts.errorText;
}

function getDescribedBy(options: FormFieldOptions, ids: FormFieldIds, parts: FormFieldParts) {
  if (showsFormFieldError(options, parts)) return ids.error;
  return parts.helperText ? ids.helper : undefined;
}

/** Attributes for the control inside. */
export function getFormFieldControlAttributes(
  options: FormFieldOptions,
  ids: FormFieldIds,
  parts: FormFieldParts = {},
) {
  const o = resolveFormFieldOptions(options);
  return {
    id: ids.control,
    disabled: o.disabled || undefined,
    required: o.required || undefined,
    "aria-invalid": o.invalid ? ("true" as const) : undefined,
    "aria-describedby": getDescribedBy(o, ids, parts),
  };
}

/** Attributes for the root. Only a group needs them: otherwise the control has them. */
export function getFormFieldRootAttributes(
  options: FormFieldOptions,
  ids: FormFieldIds,
  parts: FormFieldParts = {},
) {
  const o = resolveFormFieldOptions(options);
  if (!o.group) return {};
  return {
    role: "group" as const,
    "aria-labelledby": parts.label ? ids.label : undefined,
    "aria-describedby": getDescribedBy(o, ids, parts),
    "aria-disabled": o.disabled ? ("true" as const) : undefined,
  };
}

/** What a form knows about a control: `{ required: true }`, or null when it is fine. */
export type FormFieldErrors = Readonly<Record<string, unknown>> | null | undefined;

/** The first text that belongs to one of the errors, in the order of `texts`. */
export function getFormFieldErrorText(
  errors: FormFieldErrors,
  texts: Readonly<Record<string, string>> | undefined,
): string | undefined {
  if (!errors || !texts) return undefined;
  const key = Object.keys(texts).find((name) => name in errors);
  return key && texts[key];
}
