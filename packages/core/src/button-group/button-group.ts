import type { ButtonColor, ButtonOptions, ButtonSize, ButtonVariant } from "../button/button";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless ButtonGroup: buttons that belong together, such as "Save" with a
 * small arrow for more ways to save.
 *
 *   div.nexa-button-group[role=group]
 *     button.nexa-button
 *     span.nexa-button-group__text      a text between the buttons, such as "2 of 5"
 *
 * Every button does its own thing and is its own Tab stop. For buttons that
 * stay pressed, to choose something, there is ToggleGroup.
 */

export const BUTTON_GROUP_ORIENTATIONS = ["horizontal", "vertical"] as const;
export type ButtonGroupOrientation = (typeof BUTTON_GROUP_ORIENTATIONS)[number];

export interface ButtonGroupOptions {
  /** For all buttons in the group. A button can still choose its own. */
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  /** All buttons are off. */
  disabled?: boolean;
  orientation?: ButtonGroupOrientation;
  /** The buttons touch each other, and only the ends are round. `false`: with space between. */
  attached?: boolean;
  /** As wide as the space there is, with equal buttons. Buttons with only an icon keep their size. */
  fullWidth?: boolean;
}

export const BUTTON_GROUP_DEFAULTS = {
  orientation: "horizontal",
  attached: true,
  fullWidth: false,
} as const satisfies ButtonGroupOptions;

export const BUTTON_GROUP_CLASS = "nexa-button-group";

export function getButtonGroupClassName(options: ButtonGroupOptions = {}): string {
  const { orientation, attached, fullWidth } = options;
  const o = resolveOptions<Required<Pick<ButtonGroupOptions, "orientation" | "attached" | "fullWidth">>>(
    BUTTON_GROUP_DEFAULTS,
    { orientation, attached, fullWidth },
  );
  return cx(
    BUTTON_GROUP_CLASS,
    `${BUTTON_GROUP_CLASS}--${o.orientation}`,
    o.attached && `${BUTTON_GROUP_CLASS}--attached`,
    o.fullWidth && `${BUTTON_GROUP_CLASS}--full-width`,
  );
}

/** What a button in the group looks like: its own choice first, then that of the group. */
export function getGroupedButtonOptions(
  button: ButtonOptions,
  group: ButtonGroupOptions | null | undefined,
): ButtonOptions {
  if (!group) return button;
  return {
    ...button,
    variant: button.variant ?? group.variant,
    color: button.color ?? group.color,
    size: button.size ?? group.size,
    disabled: button.disabled || group.disabled,
  };
}
