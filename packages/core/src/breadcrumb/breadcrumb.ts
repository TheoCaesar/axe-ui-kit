import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Breadcrumb: the way back up from the current page. Follows
 * https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
 *
 * Anatomy:
 *
 *   nav.nexa-breadcrumb                 aria-label="Breadcrumb", size and overflow classes
 *     ol.nexa-breadcrumb__list
 *       li.nexa-breadcrumb__item
 *         a|button|span.nexa-breadcrumb__link   aria-current="page" on the last one
 *           svg                         optional icon
 *           span.nexa-breadcrumb__label
 *         span.nexa-breadcrumb__separator      aria-hidden
 *       li.nexa-breadcrumb__item
 *         button.nexa-breadcrumb__more  "…", for the pages left out
 */

export const BREADCRUMB_SIZES = ["sm", "md", "lg"] as const;
export const BREADCRUMB_SEPARATORS = ["chevron", "slash", "arrow", "dot"] as const;
export const BREADCRUMB_UNDERLINES = ["hover", "always", "none"] as const;
export const BREADCRUMB_OVERFLOWS = ["wrap", "truncate", "scroll"] as const;
export const BREADCRUMB_COLLAPSE_MODES = ["menu", "expand"] as const;

export type BreadcrumbSize = (typeof BREADCRUMB_SIZES)[number];
export type BreadcrumbSeparator = (typeof BREADCRUMB_SEPARATORS)[number];
export type BreadcrumbUnderline = (typeof BREADCRUMB_UNDERLINES)[number];
export type BreadcrumbOverflow = (typeof BREADCRUMB_OVERFLOWS)[number];
export type BreadcrumbCollapseMode = (typeof BREADCRUMB_COLLAPSE_MODES)[number];

export interface BreadcrumbItemInput {
  label: string;
  /** Address of the page. Without one the item is a button, or plain text when it is the last. */
  href?: string;
  /** Path data (24×24 grid, 2px stroke) of an icon before the text. */
  icon?: string;
  /** Show only the icon. The label is still read out. */
  iconOnly?: boolean;
  disabled?: boolean;
}

export interface BreadcrumbOptions {
  size?: BreadcrumbSize;
  underline?: BreadcrumbUnderline;
  /** When it doesn't fit: "wrap" to a new line, "truncate" long names, or "scroll" sideways. */
  overflow?: BreadcrumbOverflow;
  /** Leave out the middle when there are more items than this. 0 shows everything. */
  maxItems?: number;
  /** How many stay at the start when the middle is left out. */
  itemsBefore?: number;
  /** How many stay at the end. */
  itemsAfter?: number;
}

export type ResolvedBreadcrumbOptions = Required<BreadcrumbOptions>;

export const BREADCRUMB_DEFAULTS: ResolvedBreadcrumbOptions = {
  size: "md",
  underline: "hover",
  overflow: "wrap",
  maxItems: 0,
  itemsBefore: 1,
  itemsAfter: 2,
};

/** Texts, for translation. */
export interface BreadcrumbLabels {
  /** Name of the navigation. */
  nav: string;
  /** Name of the "…" button. */
  more: string;
}

export const BREADCRUMB_LABELS: BreadcrumbLabels = { nav: "Breadcrumb", more: "Show hidden pages" };

export const BREADCRUMB_CLASS = "nexa-breadcrumb";

/** Path data (24×24 grid, 2px stroke) of the drawn separators, and of the "…" button. */
export const BREADCRUMB_SEPARATOR_PATHS: Partial<Record<BreadcrumbSeparator, string>> = {
  chevron: "M9 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
};
export const BREADCRUMB_MORE_ICON_PATH = "M5 12h.01M12 12h.01M19 12h.01";

/** A separator you name is drawn or a character. Any other text is shown as it is. */
export function getBreadcrumbSeparator(separator: string): { path?: string; text?: string } {
  const path = BREADCRUMB_SEPARATOR_PATHS[separator as BreadcrumbSeparator];
  if (path) return { path };
  if (separator === "slash") return { text: "/" };
  return { text: separator === "dot" ? "·" : separator };
}

export function getBreadcrumbClassName(options: BreadcrumbOptions = {}): string {
  const o = resolveOptions(BREADCRUMB_DEFAULTS, options);
  return cx(
    BREADCRUMB_CLASS,
    `${BREADCRUMB_CLASS}--${o.size}`,
    `${BREADCRUMB_CLASS}--underline-${o.underline}`,
    `${BREADCRUMB_CLASS}--${o.overflow}`,
  );
}

export interface BreadcrumbSplit<T> {
  before: T[];
  /** The items behind the "…". Empty when everything fits. */
  hidden: T[];
  after: T[];
}

/** Which items show and which hide behind the "…". The last item, the current page, always shows. */
export function splitBreadcrumb<T>(items: readonly T[], options: BreadcrumbOptions = {}): BreadcrumbSplit<T> {
  const o = resolveOptions(BREADCRUMB_DEFAULTS, options);
  const before = Math.max(0, Math.floor(o.itemsBefore));
  const after = Math.max(1, Math.floor(o.itemsAfter));
  if (!(o.maxItems > 0) || items.length <= o.maxItems || before + after >= items.length)
    return { before: [...items], hidden: [], after: [] };
  const end = items.length - after;
  return { before: items.slice(0, before), hidden: items.slice(before, end), after: items.slice(end) };
}

export interface BreadcrumbItemState {
  current?: boolean;
  disabled?: boolean;
}

export function getBreadcrumbLinkAttributes(item: BreadcrumbItemInput, current: boolean) {
  return {
    className: cx(
      `${BREADCRUMB_CLASS}__link`,
      current && `${BREADCRUMB_CLASS}__link--current`,
      item.disabled && `${BREADCRUMB_CLASS}__link--disabled`,
    ),
    "aria-current": current ? ("page" as const) : undefined,
    "aria-disabled": item.disabled ? ("true" as const) : undefined,
    /** Cut-off names can still be read with the mouse. */
    title: item.label,
  };
}

/** What an item is: a link, a button for the app to handle, or just text. */
export function getBreadcrumbItemKind(
  item: BreadcrumbItemInput,
  current: boolean,
): "link" | "button" | "text" {
  if (current || item.disabled) return "text";
  return item.href === undefined ? "button" : "link";
}

/**
 * The breadcrumb as structured data (JSON-LD), which search engines show under
 * a result. Put it in a <script type="application/ld+json">. `origin` turns
 * "/docs" into a full address.
 */
export function getBreadcrumbJsonLd(items: readonly BreadcrumbItemInput[], origin = ""): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      ...(item.href === undefined
        ? {}
        : { item: /^[a-z]+:/i.test(item.href) ? item.href : origin + item.href }),
    })),
    // "</script>" in a name would end the script element early.
  }).replace(/</g, "\\u003c");
}
