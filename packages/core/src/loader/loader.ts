import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Loader: small moving shapes for a short wait. The round one is Spinner.
 *
 *   span.nexa-loader[role=status]
 *     span.nexa-loader__shapes    decorative
 *       span × 3 (dots, bars) or 2 (pulse)
 *     span.nexa-loader__label     visible, or only for screen readers
 */

export const LOADER_VARIANTS = ["dots", "pulse", "bars"] as const;
export const LOADER_SIZES = ["sm", "md", "lg"] as const;
export const LOADER_COLORS = [
  "primary",
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
  "current",
] as const;
export type LoaderVariant = (typeof LOADER_VARIANTS)[number];
export type LoaderSize = (typeof LOADER_SIZES)[number];
export type LoaderColor = (typeof LOADER_COLORS)[number];

export interface LoaderOptions {
  variant?: LoaderVariant;
  size?: LoaderSize;
  /** "current" takes the colour of the text around it, for in a button. */
  color?: LoaderColor;
}
export const LOADER_DEFAULTS: Required<LoaderOptions> = { variant: "dots", size: "md", color: "primary" };
export const LOADER_CLASS = "nexa-loader";
export const LOADER_LABEL = "Loading";
/** How many shapes each one draws. */
export const LOADER_SHAPES: Record<LoaderVariant, number> = { dots: 3, pulse: 2, bars: 3 };

export function getLoaderClassName(options: LoaderOptions = {}): string {
  const o = resolveOptions(LOADER_DEFAULTS, options);
  return cx(
    LOADER_CLASS,
    `${LOADER_CLASS}--${o.variant}`,
    `${LOADER_CLASS}--${o.size}`,
    `${LOADER_CLASS}--${o.color}`,
  );
}

/** Without a label it is only decoration, because something else already says that it is busy. */
export function getLoaderAttributes(label: string | null | undefined) {
  return label ? { role: "status" as const } : { "aria-hidden": "true" as const };
}
