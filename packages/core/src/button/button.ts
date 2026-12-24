import { cx } from "../utils/cx";

/**
 * Headless Button.
 *
 * This file holds everything about a button that is the same in every
 * framework: the allowed options, their defaults, the CSS class names and the
 * accessibility attributes. The React and Angular packages call these
 * functions and only add the framework glue on top.
 */

export const BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;
/** Say what an action does: green to approve, red to delete. Works with every variant but "danger". */
export const BUTTON_COLORS = ["primary", "accent", "success", "warning", "danger", "info"] as const;
export const BUTTON_SIZES = ["sm", "md", "lg"] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export type ButtonColor = (typeof BUTTON_COLORS)[number];
export type ButtonSize = (typeof BUTTON_SIZES)[number];
export type ButtonType = "button" | "submit" | "reset";

export interface ButtonOptions {
  variant?: ButtonVariant;
  /**
   * Fills a primary button, tints a secondary one and colours the text of a ghost. Not everybody sees
   * the difference, so the text or icon has to say it too.
   */
  color?: ButtonColor;
  /** Square, for one icon. Give the button a name: `aria-label`, or a Tooltip with relationship "label". */
  iconOnly?: boolean;
  size?: ButtonSize;
  type?: ButtonType;
  disabled?: boolean;
  /** Shows a busy state; the button can't be activated while loading. */
  loading?: boolean;
  /** Stretches the button to the width of its container. */
  fullWidth?: boolean;
}

export type ResolvedButtonOptions = Required<Omit<ButtonOptions, "color">> & Pick<ButtonOptions, "color">;

export const BUTTON_DEFAULTS: ResolvedButtonOptions = {
  variant: "primary",
  size: "md",
  type: "button",
  disabled: false,
  loading: false,
  fullWidth: false,
  iconOnly: false,
};

/** Root CSS class shared by every framework. Styles live in @nexa-ui/tokens. */
export const BUTTON_CLASS = "nexa-button";

/** Fills in defaults, ignoring keys that are explicitly `undefined`. */
export function resolveButtonOptions(options: ButtonOptions = {}): ResolvedButtonOptions {
  const resolved = { ...BUTTON_DEFAULTS };
  for (const key of Object.keys(options) as Array<keyof ButtonOptions>) {
    const value = options[key];
    if (value !== undefined) {
      (resolved as Record<string, unknown>)[key] = value;
    }
  }
  return resolved;
}

/** True when the button should not react to clicks. */
export function isButtonInert(options: ButtonOptions = {}): boolean {
  const { disabled, loading } = resolveButtonOptions(options);
  return disabled || loading;
}

/** BEM-style class list, e.g. "nexa-button nexa-button--primary nexa-button--md". */
export function getButtonClassName(options: ButtonOptions = {}): string {
  const o = resolveButtonOptions(options);
  return cx(
    BUTTON_CLASS,
    `${BUTTON_CLASS}--${o.variant}`,
    `${BUTTON_CLASS}--${o.size}`,
    o.color && o.variant !== "danger" && `${BUTTON_CLASS}--color-${o.color}`,
    o.iconOnly && `${BUTTON_CLASS}--icon-only`,
    o.fullWidth && `${BUTTON_CLASS}--full-width`,
    o.loading && `${BUTTON_CLASS}--loading`,
  );
}

export interface ButtonAttributes {
  type: ButtonType;
  disabled: boolean;
  "aria-disabled"?: "true";
  "aria-busy"?: "true";
  "data-variant": ButtonVariant;
  "data-size": ButtonSize;
}

/**
 * Native and ARIA attributes for the <button> element.
 *
 * A loading button stays focusable (so screen readers can still announce it)
 * but is marked aria-disabled and aria-busy. A disabled button uses the
 * native `disabled` attribute.
 */
export function getButtonAttributes(options: ButtonOptions = {}): ButtonAttributes {
  const o = resolveButtonOptions(options);
  const attrs: ButtonAttributes = {
    type: o.type,
    disabled: o.disabled,
    "data-variant": o.variant,
    "data-size": o.size,
  };
  if (o.disabled || o.loading) attrs["aria-disabled"] = "true";
  if (o.loading) attrs["aria-busy"] = "true";
  return attrs;
}

/**
 * Wraps a click handler so it is skipped while the button is inert.
 * Frameworks pass their own event type through `E`.
 */
export function createButtonClickHandler<E extends { preventDefault(): void }>(
  getOptions: () => ButtonOptions,
  onClick?: (event: E) => void,
): (event: E) => void {
  return (event) => {
    if (isButtonInert(getOptions())) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
}
