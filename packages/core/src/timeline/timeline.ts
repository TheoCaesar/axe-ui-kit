import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Timeline: events in the order they happened. For steps people go
 * through themselves, use a Stepper.
 *
 * Anatomy:
 *
 *   ol.nexa-timeline                    orientation, align, variant and size classes
 *     li.nexa-timeline__item            colour and line classes
 *       div.nexa-timeline__opposite     the time, with `timePosition: "opposite"`
 *       div.nexa-timeline__rail         decorative
 *         span.nexa-timeline__dot       empty, an icon or a spinner
 *         span.nexa-timeline__line      to the next event; not after the last one
 *       div.nexa-timeline__content
 *         time.nexa-timeline__time      with `timePosition: "inline"`
 *         div.nexa-timeline__title
 *         div.nexa-timeline__body
 */

export const TIMELINE_ORIENTATIONS = ["vertical", "horizontal"] as const;
export const TIMELINE_ALIGNS = ["start", "end", "alternate"] as const;
export const TIMELINE_VARIANTS = ["solid", "outline", "subtle"] as const;
export const TIMELINE_SIZES = ["sm", "md", "lg"] as const;
export const TIMELINE_TIME_POSITIONS = ["inline", "opposite"] as const;
export const TIMELINE_COLORS = [
  "neutral",
  "primary",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export const TIMELINE_LINES = ["solid", "dashed", "none"] as const;

export type TimelineOrientation = (typeof TIMELINE_ORIENTATIONS)[number];
export type TimelineAlign = (typeof TIMELINE_ALIGNS)[number];
export type TimelineVariant = (typeof TIMELINE_VARIANTS)[number];
export type TimelineSize = (typeof TIMELINE_SIZES)[number];
export type TimelineTimePosition = (typeof TIMELINE_TIME_POSITIONS)[number];
export type TimelineColor = (typeof TIMELINE_COLORS)[number];
export type TimelineLine = (typeof TIMELINE_LINES)[number];

export interface TimelineOptions {
  /** A horizontal one scrolls sideways when it doesn't fit. */
  orientation?: TimelineOrientation;
  /** Which side of the line the text is on. "alternate" changes sides every time. For a vertical timeline. */
  align?: TimelineAlign;
  /** The look of the dots. */
  variant?: TimelineVariant;
  size?: TimelineSize;
  /** The time above the title, or on the other side of the line. */
  timePosition?: TimelineTimePosition;
}

export type ResolvedTimelineOptions = Required<TimelineOptions>;

export const TIMELINE_DEFAULTS: ResolvedTimelineOptions = {
  orientation: "vertical",
  align: "start",
  variant: "solid",
  size: "md",
  timePosition: "inline",
};

export const TIMELINE_CLASS = "nexa-timeline";

export function resolveTimelineOptions(options: TimelineOptions = {}): ResolvedTimelineOptions {
  return resolveOptions(TIMELINE_DEFAULTS, options);
}

export function getTimelineClassName(options: TimelineOptions = {}): string {
  const o = resolveTimelineOptions(options);
  return cx(
    TIMELINE_CLASS,
    `${TIMELINE_CLASS}--${o.orientation}`,
    // Sides only exist next to a vertical line.
    o.orientation === "vertical" && `${TIMELINE_CLASS}--${o.align}`,
    `${TIMELINE_CLASS}--${o.variant}`,
    `${TIMELINE_CLASS}--${o.size}`,
    `${TIMELINE_CLASS}--time-${o.timePosition}`,
  );
}

export interface TimelineItemOptions {
  color?: TimelineColor;
  /** The line to the next event. "dashed" for something that isn't certain or hasn't happened. */
  line?: TimelineLine;
  /** Shows a spinner in the dot: this is happening now. */
  loading?: boolean;
}

export type ResolvedTimelineItemOptions = Required<TimelineItemOptions>;

export const TIMELINE_ITEM_DEFAULTS: ResolvedTimelineItemOptions = {
  color: "primary",
  line: "solid",
  loading: false,
};

export function getTimelineItemClassName(options: TimelineItemOptions = {}, hasIcon = false): string {
  const o = resolveOptions(TIMELINE_ITEM_DEFAULTS, options);
  return cx(
    `${TIMELINE_CLASS}__item`,
    `${TIMELINE_CLASS}__item--${o.color}`,
    o.line !== "solid" && `${TIMELINE_CLASS}__item--line-${o.line}`,
    (hasIcon || o.loading) && `${TIMELINE_CLASS}__item--icon`,
  );
}
