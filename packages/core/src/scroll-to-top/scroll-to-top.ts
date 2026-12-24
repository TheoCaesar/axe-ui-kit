import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { getScrollProgress, type Scroller } from "../utils/scroll";

/**
 * Headless ScrollToTop: a round button in a corner that appears after you
 * scrolled down, and brings you back up.
 *
 *   button.nexa-scroll-top           data-visible when it shows
 *     svg.nexa-scroll-top__ring      optional: how far you are
 *     svg                            the arrow
 */

export const SCROLL_TO_TOP_PLACEMENTS = ["bottom-end", "bottom-start", "bottom-center"] as const;
export const SCROLL_TO_TOP_SIZES = ["sm", "md", "lg"] as const;
export const SCROLL_TO_TOP_VARIANTS = ["primary", "surface"] as const;
export type ScrollToTopPlacement = (typeof SCROLL_TO_TOP_PLACEMENTS)[number];
export type ScrollToTopSize = (typeof SCROLL_TO_TOP_SIZES)[number];
export type ScrollToTopVariant = (typeof SCROLL_TO_TOP_VARIANTS)[number];

export interface ScrollToTopOptions {
  placement?: ScrollToTopPlacement;
  size?: ScrollToTopSize;
  variant?: ScrollToTopVariant;
  /** A ring around the button shows how far you are. */
  showProgress?: boolean;
  /** Scrolls a box, not the page. The box then needs a parent with `position: relative`. */
  contained?: boolean;
}
export const SCROLL_TO_TOP_DEFAULTS: Required<ScrollToTopOptions> = {
  placement: "bottom-end",
  size: "md",
  variant: "primary",
  showProgress: false,
  contained: false,
};
/** Shows up after this many px. */
export const SCROLL_TO_TOP_THRESHOLD = 300;
export const SCROLL_TO_TOP_CLASS = "nexa-scroll-top";
export const SCROLL_TO_TOP_LABEL = "Back to top";
export const SCROLL_TO_TOP_ICON_PATH = "M12 19V5M6 11l6-6 6 6";

export function getScrollToTopClassName(options: ScrollToTopOptions = {}): string {
  const o = resolveOptions(SCROLL_TO_TOP_DEFAULTS, options);
  return cx(
    SCROLL_TO_TOP_CLASS,
    `${SCROLL_TO_TOP_CLASS}--${o.placement}`,
    `${SCROLL_TO_TOP_CLASS}--${o.size}`,
    `${SCROLL_TO_TOP_CLASS}--${o.variant}`,
    o.contained && `${SCROLL_TO_TOP_CLASS}--contained`,
  );
}

interface ScrollToTopButton {
  toggleAttribute(name: string, on: boolean): void;
  readonly style: { setProperty(name: string, value: string): void };
}

interface TopTarget {
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  readonly style: { outline: string };
  focus(options?: { preventScroll?: boolean }): void;
}

/**
 * Goes up, and takes the focus along: the button is about to disappear, and
 * the next Tab would otherwise jump back down. `target` is the box that scrolls, or the body.
 */
export function goToTop(scroller: Scroller, target: TopTarget): void {
  scroller.scrollTo(0);
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    // A ring around the whole page says nothing.
    target.style.outline = "none";
  }
  target.focus({ preventScroll: true });
}

/** Shows and hides the button, and fills the ring. Straight on the element, so scrolling renders nothing. */
export function attachScrollToTop(
  button: ScrollToTopButton,
  scroller: Scroller,
  threshold: number = SCROLL_TO_TOP_THRESHOLD,
): () => void {
  return scroller.watch(() => {
    button.toggleAttribute("data-visible", scroller.box.scrollTop > threshold);
    button.style.setProperty("--nexa-progress", String(getScrollProgress(scroller.box)));
  });
}
