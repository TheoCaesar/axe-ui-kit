import { getNavbarHidden, type NavbarScroller } from "../navbar/navbar";
import { cx } from "../utils/cx";

/**
 * Headless BottomNavigation: the three to five main places of an app, at the
 * bottom of a phone, where the thumb is.
 *
 *   nav.nexa-bottom-nav
 *     ul.nexa-bottom-nav__items
 *       li
 *         a|button.nexa-bottom-nav__item        aria-current="page" for where you are
 *           span.nexa-bottom-nav__icon          with a badge
 *           span.nexa-bottom-nav__label
 */

export const BOTTOM_NAVIGATION_VARIANTS = ["elevated", "filled", "primary"] as const;
export const BOTTOM_NAVIGATION_POSITIONS = ["fixed", "sticky", "absolute", "static"] as const;
export const BOTTOM_NAVIGATION_LABEL_MODES = ["always", "active", "never"] as const;
export const BOTTOM_NAVIGATION_INDICATORS = ["pill", "line", "none"] as const;
export const BOTTOM_NAVIGATION_SIZES = ["sm", "md", "lg"] as const;
export const BOTTOM_NAVIGATION_BREAKPOINTS = ["never", "sm", "md", "lg"] as const;
export type BottomNavigationVariant = (typeof BOTTOM_NAVIGATION_VARIANTS)[number];
export type BottomNavigationPosition = (typeof BOTTOM_NAVIGATION_POSITIONS)[number];
export type BottomNavigationLabelMode = (typeof BOTTOM_NAVIGATION_LABEL_MODES)[number];
export type BottomNavigationIndicator = (typeof BOTTOM_NAVIGATION_INDICATORS)[number];
export type BottomNavigationSize = (typeof BOTTOM_NAVIGATION_SIZES)[number];
export type BottomNavigationBreakpoint = (typeof BOTTOM_NAVIGATION_BREAKPOINTS)[number];

export interface BottomNavigationOptions {
  /** "elevated": white with a shadow. "filled": a soft colour. "primary": the main colour. */
  variant?: BottomNavigationVariant;
  /** "fixed": the bottom of the window. "absolute": of the nearest box with `position: relative`. */
  position?: BottomNavigationPosition;
  size?: BottomNavigationSize;
  /** When the texts show. Screen readers always get them. */
  showLabels?: BottomNavigationLabelMode;
  /** How the current one stands out, next to its colour. */
  indicator?: BottomNavigationIndicator;
  /** Rounded, with space around it. */
  floating?: boolean;
  /** Goes away while scrolling down, and comes back while scrolling up. */
  hideOnScroll?: boolean;
  /** Only on windows narrower than this. */
  hideAbove?: BottomNavigationBreakpoint;
  /** A thin line above it, or around it when it floats. */
  bordered?: boolean;
}

export const BOTTOM_NAVIGATION_CLASS = "nexa-bottom-nav";

export function getBottomNavigationClassName(options: BottomNavigationOptions = {}): string {
  const {
    variant = "elevated",
    position = "fixed",
    size = "md",
    showLabels = "always",
    indicator = "pill",
  } = options;
  return cx(
    BOTTOM_NAVIGATION_CLASS,
    `${BOTTOM_NAVIGATION_CLASS}--${variant}`,
    `${BOTTOM_NAVIGATION_CLASS}--${position}`,
    `${BOTTOM_NAVIGATION_CLASS}--${size}`,
    `${BOTTOM_NAVIGATION_CLASS}--labels-${showLabels}`,
    `${BOTTOM_NAVIGATION_CLASS}--indicator-${indicator}`,
    options.floating && `${BOTTOM_NAVIGATION_CLASS}--floating`,
    options.bordered && `${BOTTOM_NAVIGATION_CLASS}--bordered`,
    options.hideAbove &&
      options.hideAbove !== "never" &&
      `${BOTTOM_NAVIGATION_CLASS}--above-${options.hideAbove}`,
  );
}

/** Hides the bar while scrolling down. Returns the cleanup. */
export function attachBottomNavigation(
  bar: {
    toggleAttribute(name: string, on: boolean): void;
    contains(node: never): boolean;
    readonly offsetHeight: number;
  },
  scroller: NavbarScroller,
  isOn: () => boolean,
): () => void {
  const getTop = () => scroller.scrollY ?? scroller.scrollTop ?? 0;
  let previous = getTop();
  const onScroll = () => {
    const top = getTop();
    const hidden = getNavbarHidden(top, previous, bar.offsetHeight);
    if (hidden === undefined) return;
    previous = top;
    bar.toggleAttribute("data-hidden", isOn() && hidden);
  };
  scroller.addEventListener("scroll", onScroll);
  return () => scroller.removeEventListener("scroll", onScroll);
}
