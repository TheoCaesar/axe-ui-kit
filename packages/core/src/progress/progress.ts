import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Progress, linear and circular, following the ARIA progressbar role:
 * https://www.w3.org/TR/wai-aria-1.2/#progressbar
 *
 * Determinate: `value` between `min` and `max`. Indeterminate: `value` null
 * (or left out), drawn as a moving bar or a spinning arc.
 *
 * Linear anatomy:
 *
 *   div.nexa-progress                       root, size/colour/state classes
 *     div.nexa-progress__header             optional: label and value text
 *       span.nexa-progress__label
 *       span.nexa-progress__value           "40%"
 *     div.nexa-progress__track              role="progressbar" + aria-value*
 *       div.nexa-progress__buffer           optional (MUI's buffer variant: e.g. video download ahead of playback)
 *       div.nexa-progress__bar              the filled part (transform: translateX)
 *     span.nexa-progress__value             here instead, with another valuePosition
 *
 * Circular anatomy:
 *
 *   div.nexa-progress-circle                root, role="progressbar" + aria-value*
 *     svg
 *       circle.nexa-progress-circle__track
 *       circle.nexa-progress-circle__bar    stroke-dasharray / stroke-dashoffset
 *     span.nexa-progress-circle__value      optional "40%" in the middle
 *
 * With shape "half" the same two circles show only their top half (a gauge).
 */

export const PROGRESS_SIZES = ["sm", "md", "lg"] as const;
export const PROGRESS_COLORS = [
  "primary",
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;

export const CIRCULAR_PROGRESS_SHAPES = ["circle", "half"] as const;

export const PROGRESS_VALUE_POSITIONS = ["top", "end", "bottom", "floating-top", "floating-bottom"] as const;
/** Where the value of a bar is. "floating": in a small box that moves along with the end of the bar. */
export type ProgressValuePosition = (typeof PROGRESS_VALUE_POSITIONS)[number];

export type CircularProgressShape = (typeof CIRCULAR_PROGRESS_SHAPES)[number];
export type ProgressSize = (typeof PROGRESS_SIZES)[number];
export type ProgressColor = (typeof PROGRESS_COLORS)[number];

export interface ProgressOptions {
  /** Current value; null or undefined means indeterminate. */
  value?: number | null;
  min?: number;
  max?: number;
  size?: ProgressSize;
  color?: ProgressColor;
  /** Linear only: diagonal stripes on the bar. */
  striped?: boolean;
  /** Linear only: the stripes move (needs `striped`). */
  animated?: boolean;
  /** Linear only: a second, lighter bar, e.g. how much of a video has downloaded. Same scale as value. */
  buffer?: number | null;
  /** Linear only: where the value is shown. */
  valuePosition?: ProgressValuePosition;
}

export interface ResolvedProgressOptions {
  value: number | null;
  min: number;
  max: number;
  size: ProgressSize;
  color: ProgressColor;
  striped: boolean;
  animated: boolean;
  buffer: number | null;
  valuePosition: ProgressValuePosition;
}

export const PROGRESS_DEFAULTS: ResolvedProgressOptions = {
  value: null,
  min: 0,
  max: 100,
  size: "md",
  color: "primary",
  striped: false,
  animated: false,
  buffer: null,
  valuePosition: "top",
};

export const PROGRESS_CLASS = "nexa-progress";
export const PROGRESS_CIRCLE_CLASS = "nexa-progress-circle";

export function resolveProgressOptions(options: ProgressOptions = {}): ResolvedProgressOptions {
  return resolveOptions(PROGRESS_DEFAULTS, options);
}

export function isProgressIndeterminate(value: number | null | undefined): boolean {
  return value == null || Number.isNaN(value);
}

/** Where `value` sits between min and max, as 0–100 (clamped). */
export function getProgressPercent(value: number | null | undefined, min = 0, max = 100): number {
  if (isProgressIndeterminate(value) || max <= min) return 0;
  const percent = (((value as number) - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, percent));
}

/** "40%" (rounded). Used for the visible value and the default aria-valuetext. */
export function formatProgressPercent(percent: number): string {
  return `${Math.round(percent)}%`;
}

export function getProgressClassName(options: ProgressOptions = {}): string {
  const o = resolveProgressOptions(options);
  return cx(
    PROGRESS_CLASS,
    `${PROGRESS_CLASS}--${o.size}`,
    `${PROGRESS_CLASS}--${o.color}`,
    isProgressIndeterminate(o.value) && `${PROGRESS_CLASS}--indeterminate`,
    o.valuePosition !== "top" && `${PROGRESS_CLASS}--value-${o.valuePosition}`,
    o.striped && `${PROGRESS_CLASS}--striped`,
    o.striped && o.animated && `${PROGRESS_CLASS}--animated`,
  );
}

export function getCircularProgressClassName(
  options: ProgressOptions = {},
  shape: CircularProgressShape = "circle",
): string {
  const o = resolveProgressOptions(options);
  return cx(
    PROGRESS_CIRCLE_CLASS,
    `${PROGRESS_CIRCLE_CLASS}--${o.size}`,
    `${PROGRESS_CIRCLE_CLASS}--${o.color}`,
    shape === "half" && `${PROGRESS_CIRCLE_CLASS}--half`,
    isProgressIndeterminate(o.value) && `${PROGRESS_CIRCLE_CLASS}--indeterminate`,
  );
}

export interface ProgressAttributes {
  role: "progressbar";
  "aria-valuemin": number;
  "aria-valuemax": number;
  "aria-valuenow"?: number;
  "aria-valuetext"?: string;
  "aria-labelledby"?: string;
  "aria-busy"?: "true";
}

/**
 * Attributes for the element with role="progressbar". Indeterminate bars
 * leave out aria-valuenow (that's how screen readers know) and are busy.
 *
 * @param valueText custom spoken value, e.g. "Step 2 of 5"; default "40%"
 * @param labelId   id of a visible label, if there is one
 */
export function getProgressAttributes(
  options: ProgressOptions = {},
  valueText?: string | null,
  labelId?: string | null,
): ProgressAttributes {
  const o = resolveProgressOptions(options);
  const attrs: ProgressAttributes = {
    role: "progressbar",
    "aria-valuemin": o.min,
    "aria-valuemax": o.max,
  };
  if (isProgressIndeterminate(o.value)) {
    attrs["aria-busy"] = "true";
  } else {
    attrs["aria-valuenow"] = o.value as number;
    attrs["aria-valuetext"] = valueText ?? formatProgressPercent(getProgressPercent(o.value, o.min, o.max));
  }
  if (labelId) attrs["aria-labelledby"] = labelId;
  return attrs;
}

/**
 * The bar is full width and slid left by what is missing
 * (MUI's technique: transform is cheaper to animate than width).
 */
export function getLinearProgressTransform(percent: number): string {
  return `translateX(-${100 - percent}%)`;
}

export interface CircularProgressGeometry {
  /** SVG viewBox ("0 0 44 44"). */
  viewBox: string;
  /** Centre x and y. */
  center: number;
  radius: number;
  strokeWidth: number;
  /** How long the whole line is: around the circle, or half of that. */
  circumference: number;
  /** Half only: draws the line once, and nothing on the rest of the circle. */
  dashArray?: string;
  /** Half only: an SVG transform, so the line starts on the left. */
  transform?: string;
}

const CIRCLE_BOX = 44;

/** Thickness of the ring per size, in viewBox units (the box is 44 wide). */
export const CIRCULAR_PROGRESS_THICKNESS: Record<ProgressSize, number> = { sm: 4, md: 3.6, lg: 3.2 };

/** The circle the ring is drawn on; the stroke stays inside the 44×44 box. */
export function getCircularProgressGeometry(
  strokeWidth = 3.6,
  shape: CircularProgressShape = "circle",
): CircularProgressGeometry {
  const radius = (CIRCLE_BOX - strokeWidth) / 2;
  if (shape === "half") {
    const center = CIRCLE_BOX / 2;
    const length = Math.PI * radius;
    return {
      // Below the middle there is only room for the round ends of the line.
      viewBox: `0 0 ${CIRCLE_BOX} ${center + strokeWidth / 2}`,
      center,
      radius,
      strokeWidth,
      circumference: length,
      dashArray: `${length} ${4 * length}`,
      transform: `rotate(180 ${center} ${center})`,
    };
  }
  return {
    viewBox: `0 0 ${CIRCLE_BOX} ${CIRCLE_BOX}`,
    center: CIRCLE_BOX / 2,
    radius,
    strokeWidth,
    circumference: 2 * Math.PI * radius,
  };
}

/**
 * How much of the ring stays empty. A stroke-dasharray of one circumference
 * draws one dash as long as the ring; offsetting it by the missing part
 * leaves exactly `percent` of the ring drawn.
 */
export function getCircularProgressDashOffset(percent: number, circumference: number): number {
  return ((100 - percent) / 100) * circumference;
}
