import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless EmptyState: what to show where there is nothing to show yet.
 *
 * Anatomy:
 *
 *   div.nexa-empty-state                size, variant and align classes; role="status" with `announce`
 *     div.nexa-empty-state__icon        decorative
 *     div.nexa-empty-state__title       role="heading"
 *     div.nexa-empty-state__description why it is empty, and what to do
 *     div.nexa-empty-state__actions     a button to do it
 */

export const EMPTY_STATE_KINDS = ["empty", "search", "error", "locked", "done"] as const;
export const EMPTY_STATE_VARIANTS = ["plain", "outline", "dashed", "filled"] as const;
export const EMPTY_STATE_SIZES = ["sm", "md", "lg"] as const;
export const EMPTY_STATE_ALIGNS = ["center", "start"] as const;

export type EmptyStateKind = (typeof EMPTY_STATE_KINDS)[number];
export type EmptyStateVariant = (typeof EMPTY_STATE_VARIANTS)[number];
export type EmptyStateSize = (typeof EMPTY_STATE_SIZES)[number];
export type EmptyStateAlign = (typeof EMPTY_STATE_ALIGNS)[number];
export type EmptyStateHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface EmptyStateOptions {
  /** Why it is empty. Chooses the icon: nothing yet, nothing found, it failed, no access or all done. */
  kind?: EmptyStateKind;
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  align?: EmptyStateAlign;
  /** Level of the title; pick the one that fits the page's outline. */
  headingLevel?: EmptyStateHeadingLevel;
  /** Screen readers read it when it appears. For results that change while people type. */
  announce?: boolean;
}

export type ResolvedEmptyStateOptions = Required<EmptyStateOptions>;

export const EMPTY_STATE_DEFAULTS: ResolvedEmptyStateOptions = {
  kind: "empty",
  variant: "plain",
  size: "md",
  align: "center",
  headingLevel: 3,
  announce: false,
};

export const EMPTY_STATE_CLASS = "nexa-empty-state";

export function resolveEmptyStateOptions(options: EmptyStateOptions = {}): ResolvedEmptyStateOptions {
  return resolveOptions(EMPTY_STATE_DEFAULTS, options);
}

export function getEmptyStateClassName(options: EmptyStateOptions = {}): string {
  const o = resolveEmptyStateOptions(options);
  return cx(
    EMPTY_STATE_CLASS,
    `${EMPTY_STATE_CLASS}--${o.kind}`,
    `${EMPTY_STATE_CLASS}--${o.variant}`,
    `${EMPTY_STATE_CLASS}--${o.size}`,
    `${EMPTY_STATE_CLASS}--${o.align}`,
  );
}

export function getEmptyStateAttributes(options: EmptyStateOptions = {}): { role?: "status" } {
  return resolveEmptyStateOptions(options).announce ? { role: "status" } : {};
}

export function getEmptyStateHeadingAttributes(options: EmptyStateOptions = {}) {
  return { role: "heading" as const, "aria-level": resolveEmptyStateOptions(options).headingLevel };
}

/** Path data (24×24 grid, 2px stroke) of the icon per kind. */
export const EMPTY_STATE_ICON_PATHS: Record<EmptyStateKind, string> = {
  empty: "M3 13l3-8h12l3 8v6H3zM3 13h5l1.5 3h5l1.5-3h5",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5M9 9l4 4M13 9l-4 4",
  error: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5M12 16h.01",
  locked: "M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v1.5",
  done: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.7 2.5L16 9.5",
};
