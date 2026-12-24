import { ALERT_ICON_PATHS } from "../alert/alert";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless StatusIndicator: how something is doing, such as "Online" or "Build failed".
 *
 *   span.nexa-status
 *     span.nexa-status__dot  or  span.nexa-status__icon    decorative
 *     span.nexa-status__label                              the text, or only for screen readers
 */

export const STATUS_INDICATOR_COLORS = [
  "neutral",
  "primary",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export const STATUS_INDICATOR_VARIANTS = ["plain", "subtle"] as const;
export const STATUS_INDICATOR_SIZES = ["sm", "md", "lg"] as const;
export type StatusIndicatorColor = (typeof STATUS_INDICATOR_COLORS)[number];
export type StatusIndicatorVariant = (typeof STATUS_INDICATOR_VARIANTS)[number];
export type StatusIndicatorSize = (typeof STATUS_INDICATOR_SIZES)[number];

export interface StatusIndicatorOptions {
  color?: StatusIndicatorColor;
  /** "subtle" has a soft background. */
  variant?: StatusIndicatorVariant;
  size?: StatusIndicatorSize;
  /** Waves around the dot, for something that is going on right now. */
  pulse?: boolean;
  /** A thin line around "subtle", for a place where its colour alone is not enough. */
  bordered?: boolean;
}
export const STATUS_INDICATOR_DEFAULTS: Required<StatusIndicatorOptions> = {
  color: "neutral",
  variant: "plain",
  size: "md",
  pulse: false,
  bordered: false,
};
export const STATUS_INDICATOR_CLASS = "nexa-status";

export function getStatusIndicatorClassName(options: StatusIndicatorOptions = {}): string {
  const o = resolveOptions(STATUS_INDICATOR_DEFAULTS, options);
  return cx(
    STATUS_INDICATOR_CLASS,
    `${STATUS_INDICATOR_CLASS}--${o.variant}`,
    `${STATUS_INDICATOR_CLASS}--${o.size}`,
    `${STATUS_INDICATOR_CLASS}--${o.color}`,
    o.pulse && `${STATUS_INDICATOR_CLASS}--pulse`,
    o.bordered && `${STATUS_INDICATOR_CLASS}--bordered`,
  );
}

/** The icon that goes with a colour, so the meaning doesn't depend on the colour. */
export function getStatusIndicatorIconPath(color: StatusIndicatorColor = "neutral"): string {
  return color in ALERT_ICON_PATHS
    ? ALERT_ICON_PATHS[color as keyof typeof ALERT_ICON_PATHS]
    : ALERT_ICON_PATHS.info;
}
