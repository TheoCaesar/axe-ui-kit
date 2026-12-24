import { focusJumpTarget } from "../skip-link/skip-link";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import type { ScrollBox, ScrollDocument, Scroller } from "../utils/scroll";

/**
 * Headless Scrollspy: the headings of a page as links. The one you are reading is marked.
 *
 *   nav.nexa-scrollspy
 *     ul.nexa-scrollspy__list
 *       li
 *         a.nexa-scrollspy__link    aria-current="location" on the current one
 */

export const SCROLLSPY_VARIANTS = ["line", "pill", "plain"] as const;
export const SCROLLSPY_SIZES = ["sm", "md"] as const;
export const SCROLLSPY_ORIENTATIONS = ["vertical", "horizontal"] as const;
export type ScrollspyVariant = (typeof SCROLLSPY_VARIANTS)[number];
export type ScrollspySize = (typeof SCROLLSPY_SIZES)[number];
export type ScrollspyOrientation = (typeof SCROLLSPY_ORIENTATIONS)[number];

export interface ScrollspyItemInput {
  /** The `id` of the heading or section. */
  value: string;
  label: string;
  /** 1 for a heading, 2 for one below it, and so on. */
  level?: number;
}

export interface ScrollspyOptions {
  variant?: ScrollspyVariant;
  size?: ScrollspySize;
  orientation?: ScrollspyOrientation;
}
export const SCROLLSPY_DEFAULTS: Required<ScrollspyOptions> = {
  variant: "line",
  size: "md",
  orientation: "vertical",
};
export const SCROLLSPY_CLASS = "nexa-scrollspy";
export const SCROLLSPY_LABEL = "On this page";
/** A section is the current one when its top is this close to the top, in px. */
export const SCROLLSPY_OFFSET = 96;

export function getScrollspyClassName(options: ScrollspyOptions = {}): string {
  const o = resolveOptions(SCROLLSPY_DEFAULTS, options);
  return cx(
    SCROLLSPY_CLASS,
    `${SCROLLSPY_CLASS}--${o.variant}`,
    `${SCROLLSPY_CLASS}--${o.size}`,
    `${SCROLLSPY_CLASS}--${o.orientation}`,
  );
}

/** The last section that starts above the line. At the very end it is the last one, however short. */
export function getCurrentSection(
  sections: ReadonlyArray<{ value: string; top: number }>,
  line: number,
  atEnd: boolean,
): string | null {
  if (atEnd && sections.length > 0) return sections[sections.length - 1]!.value;
  let current = sections[0]?.value ?? null;
  for (const section of sections) if (section.top <= line) current = section.value;
  return current;
}

export interface AttachScrollspyOptions {
  doc: ScrollDocument;
  scroller: Scroller;
  getItems: () => readonly ScrollspyItemInput[];
  getOffset?: () => number | undefined;
  onChange: (value: string | null) => void;
}

export function attachScrollspy({
  doc,
  scroller,
  getItems,
  getOffset,
  onChange,
}: AttachScrollspyOptions): () => void {
  return scroller.watch(() => {
    const sections = getItems().flatMap(({ value }) => {
      const element = doc.getElementById(value) as ScrollBox | null;
      return element ? [{ value, top: element.getBoundingClientRect().top - scroller.getTop() }] : [];
    });
    const { scrollTop, scrollHeight, clientHeight } = scroller.box;
    const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2;
    onChange(getCurrentSection(sections, getOffset?.() ?? SCROLLSPY_OFFSET, atEnd));
  });
}

/** Scrolls to a section and puts the keyboard there. False when it isn't on the page. */
export function scrollToSection(
  doc: ScrollDocument,
  scroller: Scroller,
  value: string,
  offset: number = SCROLLSPY_OFFSET,
): boolean {
  const element = doc.getElementById(value) as ScrollBox | null;
  if (!element) return false;
  const top = element.getBoundingClientRect().top - scroller.getTop() + scroller.box.scrollTop;
  scroller.scrollTo(Math.max(0, top - offset + 16));
  focusJumpTarget({ getElementById: () => element }, `#${encodeURIComponent(value)}`, {
    preventScroll: true,
  });
  return true;
}

/** Ctrl+click and the like open a new tab; leave those to the browser. */
export function isPlainClick(event: {
  readonly button: number;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
}): boolean {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
