import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless RadioGroup, following the APG radio group pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/radio/
 *
 * Built on real <input type="radio"> elements that share a `name`. The browser
 * then does the APG keyboard model by itself: Tab lands on the checked radio
 * (or the first one), arrow keys move and select, disabled radios are skipped,
 * and the value is submitted with the form.
 *
 * Anatomy:
 *
 *   div.nexa-radio-group                    root, role="radiogroup", modifier classes
 *     span.nexa-radio-group__label          the group's label (aria-labelledby)
 *     div.nexa-radio-group__items           the radios, in a column or a row
 *       div.nexa-radio                      one option
 *         label.nexa-radio__main
 *           span.nexa-radio__control
 *             input.nexa-radio__input       the real radio (opacity 0)
 *             span.nexa-radio__circle       what you see; the dot is a ::after
 *           span.nexa-radio__label
 *         p.nexa-radio__description         optional, per option (aria-describedby)
 *     p.nexa-radio-group__helper | p.nexa-radio-group__error
 */

export const RADIO_VARIANTS = ["solid", "outline"] as const;
export const RADIO_SIZES = ["sm", "md", "lg"] as const;
export const RADIO_ORIENTATIONS = ["vertical", "horizontal"] as const;
export const RADIO_LABEL_POSITIONS = ["end", "start"] as const;

export type RadioVariant = (typeof RADIO_VARIANTS)[number];
export type RadioSize = (typeof RADIO_SIZES)[number];
export type RadioOrientation = (typeof RADIO_ORIENTATIONS)[number];
export type RadioLabelPosition = (typeof RADIO_LABEL_POSITIONS)[number];

export interface RadioGroupOptions {
  /** "solid": filled circle with a light dot. "outline": empty circle with a coloured dot. */
  variant?: RadioVariant;
  size?: RadioSize;
  /** Options stacked ("vertical") or in a row ("horizontal"). */
  orientation?: RadioOrientation;
  labelPosition?: RadioLabelPosition;
  disabled?: boolean;
  /** Focusable and announced, but the selection can't change. */
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export type ResolvedRadioGroupOptions = Required<RadioGroupOptions>;

export const RADIO_GROUP_DEFAULTS: ResolvedRadioGroupOptions = {
  variant: "solid",
  size: "md",
  orientation: "vertical",
  labelPosition: "end",
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
};

export const RADIO_GROUP_CLASS = "nexa-radio-group";
export const RADIO_CLASS = "nexa-radio";

export function resolveRadioGroupOptions(options: RadioGroupOptions = {}): ResolvedRadioGroupOptions {
  return resolveOptions(RADIO_GROUP_DEFAULTS, options);
}

export function getRadioGroupClassName(options: RadioGroupOptions = {}): string {
  const o = resolveRadioGroupOptions(options);
  return cx(
    RADIO_GROUP_CLASS,
    `${RADIO_GROUP_CLASS}--${o.variant}`,
    `${RADIO_GROUP_CLASS}--${o.size}`,
    `${RADIO_GROUP_CLASS}--${o.orientation}`,
    o.labelPosition === "start" && `${RADIO_GROUP_CLASS}--label-start`,
    o.disabled && `${RADIO_GROUP_CLASS}--disabled`,
    o.readOnly && `${RADIO_GROUP_CLASS}--readonly`,
    o.invalid && `${RADIO_GROUP_CLASS}--invalid`,
  );
}

export interface RadioGroupIds {
  label: string;
  helper: string;
  error: string;
}

export function getRadioGroupIds(baseId: string): RadioGroupIds {
  return { label: `${baseId}-label`, helper: `${baseId}-helper`, error: `${baseId}-error` };
}

/** Which optional parts of the group are rendered. */
export interface RadioGroupParts {
  label?: boolean;
  helperText?: boolean;
  errorText?: boolean;
}

export function showsRadioGroupError(options: RadioGroupOptions, parts: RadioGroupParts = {}): boolean {
  return resolveRadioGroupOptions(options).invalid && !!parts.errorText;
}

export interface RadioGroupAttributes {
  role: "radiogroup";
  "aria-orientation": RadioOrientation;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-required"?: "true";
  "aria-invalid"?: "true";
  "aria-disabled"?: "true";
  "aria-readonly"?: "true";
}

/** Attributes for the group's root element. */
export function getRadioGroupAttributes(
  options: RadioGroupOptions,
  ids: RadioGroupIds,
  parts: RadioGroupParts = {},
): RadioGroupAttributes {
  const o = resolveRadioGroupOptions(options);
  const attrs: RadioGroupAttributes = { role: "radiogroup", "aria-orientation": o.orientation };
  if (parts.label) attrs["aria-labelledby"] = ids.label;
  const describedBy = showsRadioGroupError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined;
  if (describedBy) attrs["aria-describedby"] = describedBy;
  if (o.required) attrs["aria-required"] = "true";
  if (o.invalid) attrs["aria-invalid"] = "true";
  if (o.disabled) attrs["aria-disabled"] = "true";
  if (o.readOnly) attrs["aria-readonly"] = "true";
  return attrs;
}

/** Makes a value safe to use inside an id ("Next day" → "Next-day"). */
function toIdPart(value: string): string {
  return value.replace(/[^\w-]/g, "-");
}

export interface RadioIds {
  input: string;
  description: string;
}

/** Ids for one option. `baseId` is the group's id. */
export function getRadioIds(baseId: string, value: string): RadioIds {
  const part = toIdPart(value);
  return { input: `${baseId}-radio-${part}`, description: `${baseId}-radio-${part}-description` };
}

export interface RadioItem {
  value: string;
  /** The value currently selected in the group (null for none). */
  selected: string | null | undefined;
  /** This option alone is disabled. */
  disabled?: boolean;
  /** Shared by every radio of the group. */
  name: string;
}

export function isRadioChecked(item: Pick<RadioItem, "value" | "selected">): boolean {
  return item.selected != null && item.selected === item.value;
}

export function getRadioClassName(options: RadioGroupOptions, item: RadioItem): string {
  const o = resolveRadioGroupOptions(options);
  return cx(
    RADIO_CLASS,
    isRadioChecked(item) && `${RADIO_CLASS}--checked`,
    (o.disabled || item.disabled) && `${RADIO_CLASS}--disabled`,
  );
}

export interface RadioInputAttributes {
  id: string;
  type: "radio";
  name: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  "aria-describedby"?: string;
}

/** Attributes for one native radio. */
export function getRadioInputAttributes(
  options: RadioGroupOptions,
  item: RadioItem,
  ids: RadioIds,
  parts: { description?: boolean } = {},
): RadioInputAttributes {
  const o = resolveRadioGroupOptions(options);
  const attrs: RadioInputAttributes = {
    id: ids.input,
    type: "radio",
    name: item.name,
    value: item.value,
    checked: isRadioChecked(item),
    disabled: o.disabled || !!item.disabled,
    required: o.required,
  };
  if (parts.description) attrs["aria-describedby"] = ids.description;
  return attrs;
}

/** True when clicks and keys must not change the selection. */
export function isRadioGroupLocked(options: RadioGroupOptions = {}): boolean {
  const o = resolveRadioGroupOptions(options);
  return o.disabled || o.readOnly;
}

const SELECTING_KEYS: readonly string[] = [
  Keys.ArrowUp,
  Keys.ArrowDown,
  Keys.ArrowLeft,
  Keys.ArrowRight,
  Keys.Space,
];

/**
 * True when a key press would change the selection and must be cancelled,
 * because the group is read-only. (Arrow keys select the next radio natively;
 * Space selects the focused one.)
 */
export function shouldBlockRadioKey(key: string, options: RadioGroupOptions = {}): boolean {
  return resolveRadioGroupOptions(options).readOnly && SELECTING_KEYS.includes(key);
}
