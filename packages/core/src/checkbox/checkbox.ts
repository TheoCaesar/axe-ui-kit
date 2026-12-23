import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Checkbox, built on a real <input type="checkbox"> so forms,
 * keyboard (Space) and screen readers work natively. The visible box is a
 * styled sibling; the native input sits on top of it, invisible.
 *
 * Anatomy:
 *
 *   div.nexa-checkbox                       root, modifier classes, data-state
 *     label.nexa-checkbox__main
 *       span.nexa-checkbox__control
 *         input.nexa-checkbox__input        the real checkbox (opacity 0)
 *         span.nexa-checkbox__box           what you see; holds check and dash icons
 *       span.nexa-checkbox__label           the text
 *     p.nexa-checkbox__helper | p.nexa-checkbox__error
 *
 * The helper/error text lives outside the <label> so it is not part of the
 * accessible name; it is linked with aria-describedby instead.
 */

export const CHECKBOX_VARIANTS = ["solid", "outline"] as const;
export const CHECKBOX_SIZES = ["sm", "md", "lg"] as const;
export const CHECKBOX_LABEL_POSITIONS = ["end", "start"] as const;

export type CheckboxVariant = (typeof CHECKBOX_VARIANTS)[number];
export type CheckboxSize = (typeof CHECKBOX_SIZES)[number];
export type CheckboxLabelPosition = (typeof CHECKBOX_LABEL_POSITIONS)[number];

/** `"indeterminate"` is the "some but not all" state (aria-checked="mixed"). */
export type CheckedState = boolean | "indeterminate";

export interface CheckboxOptions {
  variant?: CheckboxVariant;
  size?: CheckboxSize;
  /** Where the label sits relative to the box. */
  labelPosition?: CheckboxLabelPosition;
  checked?: CheckedState;
  disabled?: boolean;
  /** Focusable and announced, but the user can't change it. */
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export type ResolvedCheckboxOptions = Required<CheckboxOptions>;

export const CHECKBOX_DEFAULTS: ResolvedCheckboxOptions = {
  variant: "solid",
  size: "md",
  labelPosition: "end",
  checked: false,
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
};

export const CHECKBOX_CLASS = "nexa-checkbox";

export function resolveCheckboxOptions(options: CheckboxOptions = {}): ResolvedCheckboxOptions {
  return resolveOptions(CHECKBOX_DEFAULTS, options);
}

/** "checked" | "unchecked" | "indeterminate", for data-state and styling. */
export function getCheckboxDataState(
  checked: CheckedState | undefined,
): "checked" | "unchecked" | "indeterminate" {
  if (checked === "indeterminate") return "indeterminate";
  return checked ? "checked" : "unchecked";
}

export function getCheckboxClassName(options: CheckboxOptions = {}): string {
  const o = resolveCheckboxOptions(options);
  const state = getCheckboxDataState(o.checked);
  return cx(
    CHECKBOX_CLASS,
    `${CHECKBOX_CLASS}--${o.variant}`,
    `${CHECKBOX_CLASS}--${o.size}`,
    o.labelPosition === "start" && `${CHECKBOX_CLASS}--label-start`,
    state !== "unchecked" && `${CHECKBOX_CLASS}--${state}`,
    o.disabled && `${CHECKBOX_CLASS}--disabled`,
    o.readOnly && `${CHECKBOX_CLASS}--readonly`,
    o.invalid && `${CHECKBOX_CLASS}--invalid`,
  );
}

export interface CheckboxIds {
  input: string;
  helper: string;
  error: string;
}

export function getCheckboxIds(baseId: string): CheckboxIds {
  return { input: `${baseId}-input`, helper: `${baseId}-helper`, error: `${baseId}-error` };
}

export interface CheckboxInputAttributes {
  id: string;
  type: "checkbox";
  /** The native `checked` property. */
  checked: boolean;
  /**
   * The native `indeterminate` property. There is no HTML attribute for it,
   * so wrappers must set it on the element (React: via a ref; Angular: [indeterminate]).
   */
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  "aria-checked"?: "mixed";
  "aria-readonly"?: "true";
  "aria-invalid"?: "true";
  "aria-describedby"?: string;
}

/**
 * Attributes for the native checkbox input.
 *
 * Browsers already expose `indeterminate` as "mixed"; aria-checked="mixed" is
 * added as a belt-and-braces for older screen readers.
 */
export function getCheckboxInputAttributes(
  options: CheckboxOptions,
  ids: CheckboxIds,
  parts: { helperText?: boolean; errorText?: boolean } = {},
): CheckboxInputAttributes {
  const o = resolveCheckboxOptions(options);
  const indeterminate = o.checked === "indeterminate";
  const attrs: CheckboxInputAttributes = {
    id: ids.input,
    type: "checkbox",
    checked: o.checked === true,
    indeterminate,
    disabled: o.disabled,
    required: o.required,
  };
  if (indeterminate) attrs["aria-checked"] = "mixed";
  if (o.readOnly) attrs["aria-readonly"] = "true";
  if (o.invalid) attrs["aria-invalid"] = "true";
  const describedBy = showsCheckboxError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined;
  if (describedBy) attrs["aria-describedby"] = describedBy;
  return attrs;
}

export function showsCheckboxError(options: CheckboxOptions, parts: { errorText?: boolean } = {}): boolean {
  return resolveCheckboxOptions(options).invalid && !!parts.errorText;
}

/**
 * The state after a click / Space press. Following the APG, an indeterminate
 * checkbox becomes checked.
 */
export function getNextCheckedState(current: CheckedState | undefined): boolean {
  return current === "indeterminate" ? true : !current;
}

/** True when a click should be ignored (and the native toggle prevented). */
export function isCheckboxLocked(options: CheckboxOptions = {}): boolean {
  const o = resolveCheckboxOptions(options);
  return o.disabled || o.readOnly;
}

/**
 * The state of a "select all" checkbox for a group of children:
 * all checked → true, none → false, some → "indeterminate".
 */
export function getGroupCheckedState(values: readonly boolean[]): CheckedState {
  if (values.length === 0) return false;
  const checked = values.filter(Boolean).length;
  if (checked === 0) return false;
  return checked === values.length ? true : "indeterminate";
}
