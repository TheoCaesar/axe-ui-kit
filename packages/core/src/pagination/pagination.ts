import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Pagination: links or buttons to the pages of a long list.
 *
 * Anatomy:
 *
 *   nav.nexa-pagination                    aria-label="Pagination"
 *     span.nexa-pagination__range          optional "11–20 of 97"
 *     ul.nexa-pagination__list
 *       li > button.nexa-pagination__item  first, previous, 1, 2, … , next, last
 *       li > span.nexa-pagination__ellipsis
 *     label.nexa-pagination__size          optional "Rows per page" select
 *     label.nexa-pagination__jump          optional "Go to page" field
 *
 * With align "split" the size comes right after the range, so the Tab key
 * still follows what you see.
 *
 * The current page has aria-current="page". Previous/next at the ends use
 * aria-disabled instead of `disabled`: a disabled button would drop keyboard
 * focus the moment you reach the last page.
 */

export const PAGINATION_VARIANTS = ["outline", "ghost", "subtle"] as const;
export const PAGINATION_SIZES = ["sm", "md", "lg"] as const;
export const PAGINATION_SHAPES = ["rounded", "circle"] as const;
export const PAGINATION_ALIGNMENTS = ["start", "center", "end", "split"] as const;

export type PaginationVariant = (typeof PAGINATION_VARIANTS)[number];
export type PaginationSize = (typeof PAGINATION_SIZES)[number];
export type PaginationShape = (typeof PAGINATION_SHAPES)[number];
export type PaginationAlign = (typeof PAGINATION_ALIGNMENTS)[number];

export interface PaginationOptions {
  variant?: PaginationVariant;
  size?: PaginationSize;
  shape?: PaginationShape;
  /**
   * Where the parts go in the full width. "split" puts the range and the rows
   * per page at the start, and the page buttons at the end.
   */
  align?: PaginationAlign;
  disabled?: boolean;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Pages always shown at the start and the end. */
  boundaries?: number;
  /** Previous and next buttons. */
  showPrevNext?: boolean;
  /** Buttons to the first and the last page. */
  showFirstLast?: boolean;
  /** "Page 3 of 10" instead of a button per page, for small screens. */
  compact?: boolean;
  /** Text such as "11–20 of 97" (needs `total`). */
  showRange?: boolean;
  /** A field to type a page number into. */
  showJump?: boolean;
}

export type ResolvedPaginationOptions = Required<PaginationOptions>;

export const PAGINATION_DEFAULTS: ResolvedPaginationOptions = {
  variant: "ghost",
  size: "md",
  shape: "rounded",
  align: "start",
  disabled: false,
  siblings: 1,
  boundaries: 1,
  showPrevNext: true,
  showFirstLast: false,
  compact: false,
  showRange: false,
  showJump: false,
};

export const PAGINATION_DEFAULT_PAGE_SIZE = 10;

/** Every text, so it can be translated. Pass only the ones you want to change. */
export interface PaginationLabels {
  nav: string;
  first: string;
  previous: string;
  next: string;
  last: string;
  page: (page: number) => string;
  pageOf: (page: number, count: number) => string;
  range: (from: number, to: number, total: number) => string;
  pageSize: string;
  jump: string;
}

export const PAGINATION_LABELS: PaginationLabels = {
  nav: "Pagination",
  first: "First page",
  previous: "Previous page",
  next: "Next page",
  last: "Last page",
  page: (page) => `Page ${page}`,
  pageOf: (page, count) => `Page ${page} of ${count}`,
  range: (from, to, total) => `${from}–${to} of ${total}`,
  pageSize: "Rows per page",
  jump: "Go to page",
};

export const PAGINATION_CLASS = "nexa-pagination";

export type PaginationControl = "first" | "previous" | "next" | "last";
/** SVG path data (24×24, 2px stroke). */
export const PAGINATION_ICON_PATHS: Record<PaginationControl, string> = {
  first: "m17 18-6-6 6-6M7 6v12",
  previous: "m15 18-6-6 6-6",
  next: "m9 18 6-6-6-6",
  last: "m7 18 6-6-6-6M17 6v12",
};

export function resolvePaginationOptions(options: PaginationOptions = {}): ResolvedPaginationOptions {
  return resolveOptions(PAGINATION_DEFAULTS, options);
}

export function getPaginationClassName(options: PaginationOptions = {}): string {
  const o = resolvePaginationOptions(options);
  return cx(
    PAGINATION_CLASS,
    `${PAGINATION_CLASS}--${o.variant}`,
    `${PAGINATION_CLASS}--${o.size}`,
    o.shape === "circle" && `${PAGINATION_CLASS}--circle`,
    o.align !== "start" && `${PAGINATION_CLASS}--${o.align}`,
    o.disabled && `${PAGINATION_CLASS}--disabled`,
  );
}

/** Number of pages. Always at least 1, so an empty list still shows "page 1 of 1". */
export function getPageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}

export function clampPage(page: number, count: number): number {
  return Math.min(Math.max(1, Math.trunc(page) || 1), Math.max(1, count));
}

export type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Which pages to show, e.g. page 6 of 12 → 1 … 5 6 7 … 12.
 *
 * The number of items stays the same on every page, so the buttons don't move
 * under the mouse. A gap of one page shows that page instead of "…".
 */
export function getPaginationItems(
  page: number,
  count: number,
  options: Pick<PaginationOptions, "siblings" | "boundaries"> = {},
): PaginationItem[] {
  const o = resolvePaginationOptions(options);
  const siblings = Math.max(0, o.siblings);
  const boundaries = Math.max(0, o.boundaries);
  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  // Both boundaries, both siblings, the current page and two ellipses.
  if (boundaries * 2 + siblings * 2 + 3 >= count) return range(1, count);

  const current = clampPage(page, count);
  // Near an end the window stops moving, which keeps the number of items constant.
  const from = Math.max(Math.min(current - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
  const to = Math.min(Math.max(current + siblings, boundaries + siblings * 2 + 2), count - boundaries - 1);
  return [
    ...range(1, boundaries),
    from > boundaries + 2 ? "ellipsis-start" : boundaries + 1,
    ...range(from, to),
    to < count - boundaries - 1 ? "ellipsis-end" : count - boundaries,
    ...range(count - boundaries + 1, count),
  ];
}

/** First and last row of a page, counted from 1. Both 0 for an empty list. */
export function getPageRange(page: number, pageSize: number, total: number): { from: number; to: number } {
  if (total <= 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(from + pageSize - 1, total) };
}

/** The page that still shows the same first row after the page size changed. */
export function getPageAfterResize(page: number, oldSize: number, newSize: number): number {
  return Math.floor(((page - 1) * oldSize) / newSize) + 1;
}

/** Where a first/previous/next/last button leads, or null when it can't be used. */
export function getPaginationTarget(control: PaginationControl, page: number, count: number): number | null {
  const target = { first: 1, previous: page - 1, next: page + 1, last: count }[control];
  return target === page || target < 1 || target > count ? null : target;
}

/** Reads the "go to page" field. Null when it holds no number. */
export function parsePageInput(text: string, count: number): number | null {
  const page = Number(text);
  return text.trim() === "" || !Number.isFinite(page) ? null : clampPage(page, count);
}

export function getPaginationItemClassName(current = false, control = false): string {
  return cx(
    `${PAGINATION_CLASS}__item`,
    current && `${PAGINATION_CLASS}__item--current`,
    control && `${PAGINATION_CLASS}__item--control`,
  );
}

export function getPaginationItemAttributes(state: { label: string; current?: boolean; disabled?: boolean }) {
  return {
    "aria-label": state.label,
    "aria-current": state.current ? ("page" as const) : undefined,
    "aria-disabled": state.disabled ? ("true" as const) : undefined,
  };
}

/** A click that should open a link in a new tab or window: leave it to the browser. */
export function isModifiedClick(event: {
  readonly button: number;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
}): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
