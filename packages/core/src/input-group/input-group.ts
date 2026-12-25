import type { InputSize, InputVariant } from "../input/input";
import { cx } from "../utils/cx";

/**
 * Headless InputGroup: a field with something joined to it: a text such as
 * "https://", a dropdown or a button.
 *
 *   div.nexa-input-group
 *     label.nexa-input__label
 *     div.nexa-input-group__row[role=group]
 *       span.nexa-input-group__text
 *       div.nexa-input                        Input, Select, Combobox, …
 *       button.nexa-button
 *     div.nexa-input__footer                  helper or error text
 *
 * The label and the texts below it belong to the first Input in the row. A
 * dropdown needs an `aria-label` of its own.
 */

export interface InputGroupOptions {
  variant?: Exclude<InputVariant, "underline">;
  /** Also for the fields and buttons in it. */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
}

export const INPUT_GROUP_CLASS = "nexa-input-group";
export const INPUT_GROUP_VARIANTS = ["outline", "filled"] as const;

export function getInputGroupClassName(options: InputGroupOptions = {}): string {
  const { size = "md", variant = "outline" } = options;
  return cx(
    INPUT_GROUP_CLASS,
    `${INPUT_GROUP_CLASS}--${size}`,
    `${INPUT_GROUP_CLASS}--${variant}`,
    options.invalid && `${INPUT_GROUP_CLASS}--invalid`,
    options.disabled && `${INPUT_GROUP_CLASS}--disabled`,
    options.fullWidth && `${INPUT_GROUP_CLASS}--full-width`,
  );
}

/** A field takes over what the group has, unless it has its own. */
export function getGroupedInputOptions<
  T extends Omit<InputGroupOptions, "variant"> & { variant?: InputVariant },
>(own: T, group: InputGroupOptions | null | undefined): T {
  if (!group) return own;
  return {
    ...own,
    variant: own.variant ?? group.variant,
    size: own.size ?? group.size,
    disabled: own.disabled || group.disabled,
    readOnly: own.readOnly || group.readOnly,
    required: own.required || group.required,
    invalid: own.invalid || group.invalid,
    // The row gives it its width.
    fullWidth: true,
  };
}
