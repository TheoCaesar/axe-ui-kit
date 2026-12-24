import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Spinner: "something is loading, I don't know how long".
 * (When you do know how far along it is, use Progress.)
 *
 * Anatomy:
 *
 *   span.nexa-spinner                   root, role="status", size/colour/thickness/speed classes
 *     span.nexa-spinner__circle         the turning ring (a border with one transparent side)
 *     span.nexa-spinner__label          visually hidden "Loading" for screen readers
 */

export const SPINNER_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export const SPINNER_COLORS = [
  "primary",
  "accent",
  "current",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export const SPINNER_THICKNESSES = ["thin", "regular", "thick"] as const;
export const SPINNER_SPEEDS = ["slow", "normal", "fast"] as const;

export type SpinnerSize = (typeof SPINNER_SIZES)[number];
/** "current" uses the surrounding text colour (inside a button, say). */
export type SpinnerColor = (typeof SPINNER_COLORS)[number];
export type SpinnerThickness = (typeof SPINNER_THICKNESSES)[number];
export type SpinnerSpeed = (typeof SPINNER_SPEEDS)[number];

export interface SpinnerOptions {
  size?: SpinnerSize;
  color?: SpinnerColor;
  thickness?: SpinnerThickness;
  speed?: SpinnerSpeed;
}

export type ResolvedSpinnerOptions = Required<SpinnerOptions>;

export const SPINNER_DEFAULTS: ResolvedSpinnerOptions = {
  size: "md",
  color: "primary",
  thickness: "regular",
  speed: "normal",
};

export const SPINNER_CLASS = "nexa-spinner";

export function resolveSpinnerOptions(options: SpinnerOptions = {}): ResolvedSpinnerOptions {
  return resolveOptions(SPINNER_DEFAULTS, options);
}

export function getSpinnerClassName(options: SpinnerOptions = {}): string {
  const o = resolveSpinnerOptions(options);
  return cx(
    SPINNER_CLASS,
    `${SPINNER_CLASS}--${o.size}`,
    `${SPINNER_CLASS}--${o.color}`,
    o.thickness !== "regular" && `${SPINNER_CLASS}--${o.thickness}`,
    o.speed !== "normal" && `${SPINNER_CLASS}--${o.speed}`,
  );
}

export interface SpinnerAttributes {
  role?: "status";
  "aria-hidden"?: "true";
}

/**
 * A spinner with a label is a polite live region (role="status"), so screen
 * readers say "Loading" when it appears. Pass `null` as the label when
 * something else already says it, e.g. a button with aria-busy: the spinner is
 * then decorative.
 */
export function getSpinnerAttributes(label: string | null | undefined): SpinnerAttributes {
  return label ? { role: "status" } : { "aria-hidden": "true" };
}

export const SPINNER_DEFAULT_LABEL = "Loading";
