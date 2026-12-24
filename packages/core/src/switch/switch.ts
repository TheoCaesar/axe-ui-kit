import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Switch, following the APG switch pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/switch/
 *
 * Built on a real <input type="checkbox" role="switch">, so forms (name/value),
 * focus and Space work natively and screen readers announce "switch, on/off".
 * Enter also toggles, as the APG allows.
 *
 * Anatomy:
 *
 *   div.nexa-switch                         root, modifier classes, data-state
 *     label.nexa-switch__main
 *       span.nexa-switch__control
 *         input.nexa-switch__input          the real checkbox (opacity 0), role="switch"
 *         span.nexa-switch__track           what you see
 *           span.nexa-switch__thumb         the moving knob; holds the optional icons or spinner
 *       span.nexa-switch__label             the text
 *     p.nexa-switch__helper | p.nexa-switch__error
 */

export const SWITCH_SIZES = ["sm", "md", "lg"] as const;
export const SWITCH_COLORS = ["primary", "accent", "success", "danger"] as const;
export const SWITCH_LABEL_POSITIONS = ["end", "start"] as const;

export type SwitchSize = (typeof SWITCH_SIZES)[number];
/** The track colour when on. */
export type SwitchColor = (typeof SWITCH_COLORS)[number];
export type SwitchLabelPosition = (typeof SWITCH_LABEL_POSITIONS)[number];

export interface SwitchOptions {
  size?: SwitchSize;
  color?: SwitchColor;
  labelPosition?: SwitchLabelPosition;
  checked?: boolean;
  disabled?: boolean;
  /** Focusable and announced, but the user can't change it. */
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Shows a spinner in the thumb and blocks toggling, e.g. while saving the setting. */
  loading?: boolean;
  /** Shows a check (on) or a cross (off) inside the thumb, like Material 3. */
  showIcons?: boolean;
}

export type ResolvedSwitchOptions = Required<SwitchOptions>;

export const SWITCH_DEFAULTS: ResolvedSwitchOptions = {
  size: "md",
  color: "primary",
  labelPosition: "end",
  checked: false,
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
  loading: false,
  showIcons: false,
};

export const SWITCH_CLASS = "nexa-switch";

export function resolveSwitchOptions(options: SwitchOptions = {}): ResolvedSwitchOptions {
  return resolveOptions(SWITCH_DEFAULTS, options);
}

/** "checked" | "unchecked", for data-state and styling. */
export function getSwitchDataState(checked: boolean | undefined): "checked" | "unchecked" {
  return checked ? "checked" : "unchecked";
}

export function getSwitchClassName(options: SwitchOptions = {}): string {
  const o = resolveSwitchOptions(options);
  return cx(
    SWITCH_CLASS,
    `${SWITCH_CLASS}--${o.size}`,
    o.color !== "primary" && `${SWITCH_CLASS}--${o.color}`,
    o.labelPosition === "start" && `${SWITCH_CLASS}--label-start`,
    o.checked && `${SWITCH_CLASS}--checked`,
    o.disabled && `${SWITCH_CLASS}--disabled`,
    o.readOnly && `${SWITCH_CLASS}--readonly`,
    o.invalid && `${SWITCH_CLASS}--invalid`,
    o.loading && `${SWITCH_CLASS}--loading`,
    o.showIcons && `${SWITCH_CLASS}--icons`,
  );
}

export interface SwitchIds {
  input: string;
  helper: string;
  error: string;
}

export function getSwitchIds(baseId: string): SwitchIds {
  return { input: `${baseId}-input`, helper: `${baseId}-helper`, error: `${baseId}-error` };
}

export interface SwitchInputAttributes {
  id: string;
  type: "checkbox";
  role: "switch";
  checked: boolean;
  disabled: boolean;
  required: boolean;
  /** Repeats the native state; some older screen readers only read aria-checked on role="switch". */
  "aria-checked": "true" | "false";
  "aria-readonly"?: "true";
  "aria-invalid"?: "true";
  "aria-busy"?: "true";
  "aria-describedby"?: string;
}

export function showsSwitchError(options: SwitchOptions, parts: { errorText?: boolean } = {}): boolean {
  return resolveSwitchOptions(options).invalid && !!parts.errorText;
}

/** Attributes for the native input. */
export function getSwitchInputAttributes(
  options: SwitchOptions,
  ids: SwitchIds,
  parts: { helperText?: boolean; errorText?: boolean } = {},
): SwitchInputAttributes {
  const o = resolveSwitchOptions(options);
  const attrs: SwitchInputAttributes = {
    id: ids.input,
    type: "checkbox",
    role: "switch",
    checked: o.checked,
    disabled: o.disabled,
    required: o.required,
    "aria-checked": o.checked ? "true" : "false",
  };
  if (o.readOnly) attrs["aria-readonly"] = "true";
  if (o.invalid) attrs["aria-invalid"] = "true";
  if (o.loading) attrs["aria-busy"] = "true";
  const describedBy = showsSwitchError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined;
  if (describedBy) attrs["aria-describedby"] = describedBy;
  return attrs;
}

/** True when a click or key press must not change the state. */
export function isSwitchLocked(options: SwitchOptions = {}): boolean {
  const o = resolveSwitchOptions(options);
  return o.disabled || o.readOnly || o.loading;
}

/**
 * Keyboard: Space toggles natively (it's a checkbox). Enter is added here,
 * because the APG lists it as optional for switches and many users expect it.
 */
export function getSwitchKeyAction(key: string): "toggle" | null {
  return key === Keys.Enter ? "toggle" : null;
}
