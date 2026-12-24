import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Badge, in two forms:
 *
 * 1. A standalone label (Chakra's Badge, a status pill): "New", "Beta", "Paid".
 *
 *      span.nexa-badge                       variant, colour and size classes
 *
 * 2. A badge on top of something else (MUI's Badge, Mantine's Indicator): an
 *    unread count on a bell icon, a status dot on an avatar.
 *
 *      span.nexa-badge-anchor                position: relative, wraps the content
 *        …the content (icon, button, avatar)
 *        span.nexa-badge.nexa-badge--floating the count or dot, placed on a corner
 *        span.nexa-badge-anchor__sr          optional screen-reader label ("4 unread messages")
 */

export const BADGE_VARIANTS = ["solid", "subtle", "outline"] as const;
export const BADGE_COLORS = ["neutral", "primary", "accent", "success", "warning", "danger", "info"] as const;
export const BADGE_SIZES = ["sm", "md", "lg"] as const;
export const BADGE_PLACEMENTS = ["top-end", "top-start", "bottom-end", "bottom-start"] as const;
export const BADGE_OVERLAPS = ["rectangular", "circular"] as const;

export type BadgeVariant = (typeof BADGE_VARIANTS)[number];
export type BadgeColor = (typeof BADGE_COLORS)[number];
export type BadgeSize = (typeof BADGE_SIZES)[number];
/** Which corner of the content a floating badge sits on ("end" is right in left-to-right text). */
export type BadgePlacement = (typeof BADGE_PLACEMENTS)[number];
/** The content's shape: "circular" pulls the badge in to sit on a round avatar's edge. */
export type BadgeOverlap = (typeof BADGE_OVERLAPS)[number];

export interface BadgeOptions {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  /** Fully rounded ends. */
  pill?: boolean;
  /** A thin line around a subtle badge, for a place where its colour alone is not enough. */
  bordered?: boolean;
}

export type ResolvedBadgeOptions = Required<BadgeOptions>;

export const BADGE_DEFAULTS: ResolvedBadgeOptions = {
  variant: "subtle",
  color: "neutral",
  size: "md",
  pill: false,
  bordered: false,
};

export const BADGE_CLASS = "nexa-badge";

export function resolveBadgeOptions(options: BadgeOptions = {}): ResolvedBadgeOptions {
  return resolveOptions(BADGE_DEFAULTS, options);
}

/** Classes for a standalone badge. */
export function getBadgeClassName(options: BadgeOptions = {}): string {
  const o = resolveBadgeOptions(options);
  return cx(
    BADGE_CLASS,
    `${BADGE_CLASS}--${o.variant}`,
    `${BADGE_CLASS}--${o.color}`,
    `${BADGE_CLASS}--${o.size}`,
    o.pill && `${BADGE_CLASS}--pill`,
    o.bordered && `${BADGE_CLASS}--bordered`,
  );
}

/**
 * Text for a count. Numbers above `max` are capped ("99+"); strings pass
 * through. Returns null for nothing to show: null, undefined, "", or 0 when
 * `showZero` is false (an inbox with 0 unread shows no badge).
 */
export function getBadgeText(
  value: number | string | null | undefined,
  max = 99,
  showZero = false,
): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "string") return value;
  if (value === 0 && !showZero) return null;
  return value > max ? `${max}+` : String(value);
}

export interface BadgeAnchorOptions {
  /** Default "solid": a floating badge must stand out from what it sits on. */
  variant?: BadgeVariant;
  /** Default "danger", the usual colour for counts. */
  color?: BadgeColor;
  size?: BadgeSize;
  placement?: BadgePlacement;
  overlap?: BadgeOverlap;
  /** A small dot instead of the count. */
  dot?: boolean;
  /** Hides the badge (with a scale animation). */
  invisible?: boolean;
  /** Caps numbers: 120 → "99+". */
  max?: number;
  /** Shows 0 instead of hiding the badge. */
  showZero?: boolean;
}

export type ResolvedBadgeAnchorOptions = Required<BadgeAnchorOptions>;

export const BADGE_ANCHOR_DEFAULTS: ResolvedBadgeAnchorOptions = {
  variant: "solid",
  color: "danger",
  size: "sm",
  placement: "top-end",
  overlap: "rectangular",
  dot: false,
  invisible: false,
  max: 99,
  showZero: false,
};

export function resolveBadgeAnchorOptions(options: BadgeAnchorOptions = {}): ResolvedBadgeAnchorOptions {
  return resolveOptions(BADGE_ANCHOR_DEFAULTS, options);
}

export interface BadgeIndicatorState {
  /** What the floating badge shows; null when it shows nothing (or only a dot). */
  text: string | null;
  /** False when the badge is hidden: invisible, or a count with nothing to show. */
  visible: boolean;
  className: string;
}

/**
 * Everything about the floating badge of a BadgeAnchor for a given content.
 *
 *   getBadgeIndicator({ max: 99 }, 120) → { text: "99+", visible: true, className: "nexa-badge …" }
 *   getBadgeIndicator({}, 0)            → { text: null, visible: false, … }
 *   getBadgeIndicator({ dot: true })    → { text: null, visible: true, … }
 */
export function getBadgeIndicator(
  options: BadgeAnchorOptions = {},
  content?: number | string | null,
): BadgeIndicatorState {
  const o = resolveBadgeAnchorOptions(options);
  const text = o.dot ? null : getBadgeText(content, o.max, o.showZero);
  const visible = !o.invisible && (o.dot || text !== null);
  const className = cx(
    BADGE_CLASS,
    `${BADGE_CLASS}--${o.variant}`,
    `${BADGE_CLASS}--${o.color}`,
    `${BADGE_CLASS}--${o.size}`,
    `${BADGE_CLASS}--floating`,
    `${BADGE_CLASS}--${o.placement}`,
    o.overlap === "circular" && `${BADGE_CLASS}--circular`,
    o.dot && `${BADGE_CLASS}--dot`,
    !visible && `${BADGE_CLASS}--hidden`,
  );
  return { text, visible, className };
}

export const BADGE_ANCHOR_CLASS = "nexa-badge-anchor";
