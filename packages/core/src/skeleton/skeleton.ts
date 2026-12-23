import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Skeleton: a grey placeholder in the shape of content that is
 * still loading, so the page doesn't jump when it arrives.
 *
 * Anatomy:
 *
 *   span.nexa-skeleton                  one shape: text line, circle, rectangle or rounded rectangle
 *
 *   div.nexa-skeleton-text              several text lines (the last one shorter)
 *     span.nexa-skeleton.nexa-skeleton--text  × lines
 *
 *   span.nexa-skeleton.nexa-skeleton--has-children
 *     …the real content, invisible     the skeleton takes the content's size (MUI's "infer from children")
 *
 * With `loading: false` the wrappers render the content itself instead (Chakra's isLoaded).
 * Skeletons are hidden from screen readers; mark the region that is loading
 * with aria-busy="true" if you want to tell them.
 */

export const SKELETON_VARIANTS = ["text", "circular", "rectangular", "rounded"] as const;
export const SKELETON_ANIMATIONS = ["pulse", "wave", "none"] as const;

export type SkeletonVariant = (typeof SKELETON_VARIANTS)[number];
/** "pulse" fades in and out; "wave" sweeps a highlight across. */
export type SkeletonAnimation = (typeof SKELETON_ANIMATIONS)[number];

export interface SkeletonOptions {
  variant?: SkeletonVariant;
  animation?: SkeletonAnimation;
}

export type ResolvedSkeletonOptions = Required<SkeletonOptions>;

export const SKELETON_DEFAULTS: ResolvedSkeletonOptions = {
  variant: "text",
  animation: "pulse",
};

export const SKELETON_CLASS = "nexa-skeleton";

export function resolveSkeletonOptions(options: SkeletonOptions = {}): ResolvedSkeletonOptions {
  return resolveOptions(SKELETON_DEFAULTS, options);
}

export function getSkeletonClassName(options: SkeletonOptions = {}, hasChildren = false): string {
  const o = resolveSkeletonOptions(options);
  return cx(
    SKELETON_CLASS,
    `${SKELETON_CLASS}--${o.variant}`,
    o.animation !== "none" && `${SKELETON_CLASS}--${o.animation}`,
    hasChildren && `${SKELETON_CLASS}--has-children`,
  );
}

/** Numbers are pixels, strings are used as they are ("50%", "12rem"). */
export function toCssSize(value: number | string | null | undefined): string | undefined {
  if (value == null || value === "") return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export interface SkeletonSizeStyle {
  width?: string;
  height?: string;
}

/** Inline width/height for a skeleton. A circle given only one of them stays round. */
export function getSkeletonStyle(
  options: SkeletonOptions,
  width?: number | string | null,
  height?: number | string | null,
): SkeletonSizeStyle {
  const o = resolveSkeletonOptions(options);
  let w = toCssSize(width);
  let h = toCssSize(height);
  if (o.variant === "circular") {
    w ??= h;
    h ??= w;
  }
  const style: SkeletonSizeStyle = {};
  if (w) style.width = w;
  if (h) style.height = h;
  return style;
}

/**
 * Widths for a paragraph of `lines` text lines: all full, the last one
 * shorter, the way real paragraphs end.
 */
export function getSkeletonLineWidths(lines: number, lastLineWidth = "60%"): string[] {
  const count = Math.max(1, Math.floor(lines));
  return Array.from({ length: count }, (_, i) => (i === count - 1 && count > 1 ? lastLineWidth : "100%"));
}

export const SKELETON_TEXT_CLASS = "nexa-skeleton-text";
