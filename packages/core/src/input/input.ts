import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless text Input (a "text field" in Material/MUI terms).
 *
 * Anatomy (class names; styles live in @nexa-ui/tokens):
 *
 *   div.nexa-input                      root, carries the modifier classes
 *     label.nexa-input__label           optional, linked with for/id
 *     div.nexa-input__control           the visible box with the border
 *       span.nexa-input__prefix         optional slot (icon, "https://", "$" …)
 *       input.nexa-input__native        the real <input>
 *       span.nexa-input__spinner        while loading
 *       button.nexa-input__clear        when clearable and there is a value
 *       span.nexa-input__suffix         optional slot
 *     div.nexa-input__footer
 *       p.nexa-input__helper | p.nexa-input__error
 *       span.nexa-input__count          when showCount and maxLength are set
 */

export const INPUT_VARIANTS = ["outline", "filled", "underline"] as const;
export const INPUT_SIZES = ["sm", "md", "lg"] as const;

export type InputVariant = (typeof INPUT_VARIANTS)[number];
export type InputSize = (typeof INPUT_SIZES)[number];

export interface InputOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Error state: red border, aria-invalid, and the error text replaces the helper text. */
  invalid?: boolean;
  /** Shows a spinner and marks the field busy (e.g. while checking a username). */
  loading?: boolean;
  /** Shows a clear (×) button when the field has a value. Escape also clears. */
  clearable?: boolean;
  /** Shows "used / maxLength" under the field (needs maxLength). */
  showCount?: boolean;
  fullWidth?: boolean;
}

export type ResolvedInputOptions = Required<InputOptions>;

export const INPUT_DEFAULTS: ResolvedInputOptions = {
  variant: "outline",
  size: "md",
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
  loading: false,
  clearable: false,
  showCount: false,
  fullWidth: false,
};

export const INPUT_CLASS = "nexa-input";

export function resolveInputOptions(options: InputOptions = {}): ResolvedInputOptions {
  return resolveOptions(INPUT_DEFAULTS, options);
}

/** Class list for the root element. */
export function getInputClassName(options: InputOptions = {}): string {
  const o = resolveInputOptions(options);
  return cx(
    INPUT_CLASS,
    `${INPUT_CLASS}--${o.variant}`,
    `${INPUT_CLASS}--${o.size}`,
    o.invalid && `${INPUT_CLASS}--invalid`,
    o.disabled && `${INPUT_CLASS}--disabled`,
    o.readOnly && `${INPUT_CLASS}--readonly`,
    o.loading && `${INPUT_CLASS}--loading`,
    o.fullWidth && `${INPUT_CLASS}--full-width`,
  );
}

/** Ids of the parts that reference each other. Derived from one base id. */
export interface InputIds {
  input: string;
  label: string;
  helper: string;
  error: string;
  count: string;
}

export function getInputIds(baseId: string): InputIds {
  return {
    input: `${baseId}-input`,
    label: `${baseId}-label`,
    helper: `${baseId}-helper`,
    error: `${baseId}-error`,
    count: `${baseId}-count`,
  };
}

/** Which optional parts are rendered. They decide aria-describedby. */
export interface InputParts {
  helperText?: boolean;
  errorText?: boolean;
  count?: boolean;
}

export interface InputNativeAttributes {
  id: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  "aria-invalid"?: "true";
  "aria-describedby"?: string;
  "aria-busy"?: "true";
}

/**
 * Attributes for the native <input>.
 *
 * The helper text and the error text are never shown together: when the field
 * is invalid and has error text, the error replaces the helper (like MUI and
 * Material). Whatever is visible is announced via aria-describedby.
 */
export function getInputNativeAttributes(
  options: InputOptions,
  ids: InputIds,
  parts: InputParts = {},
): InputNativeAttributes {
  const o = resolveInputOptions(options);
  const describedBy = [
    showsInputError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined,
    parts.count && o.showCount ? ids.count : undefined,
  ].filter(Boolean);

  const attrs: InputNativeAttributes = {
    id: ids.input,
    disabled: o.disabled,
    readOnly: o.readOnly,
    required: o.required,
  };
  if (o.invalid) attrs["aria-invalid"] = "true";
  if (describedBy.length) attrs["aria-describedby"] = describedBy.join(" ");
  if (o.loading) attrs["aria-busy"] = "true";
  return attrs;
}

/** True when the error text (not the helper text) should be rendered. */
export function showsInputError(options: InputOptions, parts: InputParts = {}): boolean {
  return resolveInputOptions(options).invalid && !!parts.errorText;
}

/** The clear button is only useful when there is something to clear and the user may edit. */
export function isInputClearVisible(options: InputOptions, value: string | null | undefined): boolean {
  const o = resolveInputOptions(options);
  return o.clearable && !o.disabled && !o.readOnly && !!value;
}

/** "3 / 20". Returns null when there is no limit to count against. */
export function getInputCountText(value: string | null | undefined, maxLength: number | null | undefined) {
  if (maxLength == null || maxLength < 0) return null;
  return `${value?.length ?? 0} / ${maxLength}`;
}

/**
 * Keyboard behaviour of the native input. Returns what the wrapper should do.
 * Escape clears a clearable field (like a search box); otherwise nothing.
 */
export function getInputKeyAction(
  key: string,
  options: InputOptions,
  value: string | null | undefined,
): "clear" | null {
  if (key === Keys.Escape && isInputClearVisible(options, value)) return "clear";
  return null;
}
