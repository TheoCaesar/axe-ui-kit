import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Navbar: the bar at the top of a site or app.
 *
 * Anatomy:
 *
 *   header.nexa-navbar                   variant, position, size and breakpoint classes
 *     a.nexa-navbar__skip                optional "Skip to content", seen on focus
 *     div.nexa-navbar__inner             the content, with an optional largest width
 *       .nexa-navbar__brand              logo and name
 *       nav.nexa-navbar__nav             aria-label
 *         ul.nexa-navbar__list
 *           li > a.nexa-navbar__link     aria-current="page" on the current one
 *       .nexa-navbar__actions            buttons, search, avatar
 *       button.nexa-navbar__toggle       aria-expanded; only shown when the bar is narrow
 *
 * On a narrow bar the links go below it, behind the toggle. They are the same
 * elements, moved by CSS, so nothing is rendered twice. CSS looks at the width
 * of the bar itself (a container query), not of the screen.
 */

export const NAVBAR_VARIANTS = ["solid", "muted", "primary", "blurred", "transparent"] as const;
export const NAVBAR_POSITIONS = ["static", "sticky", "fixed"] as const;
export const NAVBAR_SIZES = ["sm", "md", "lg"] as const;
export const NAVBAR_BREAKPOINTS = ["never", "sm", "md", "lg", "always"] as const;
export const NAVBAR_WIDTHS = ["full", "md", "lg", "xl"] as const;
export const NAVBAR_LINK_STYLES = ["pill", "underline", "plain"] as const;

export type NavbarVariant = (typeof NAVBAR_VARIANTS)[number];
export type NavbarPosition = (typeof NAVBAR_POSITIONS)[number];
export type NavbarSize = (typeof NAVBAR_SIZES)[number];
/** Width of the bar below which the links go behind the toggle: 40, 48 or 64rem. */
export type NavbarBreakpoint = (typeof NAVBAR_BREAKPOINTS)[number];
export type NavbarWidth = (typeof NAVBAR_WIDTHS)[number];
export type NavbarLinkStyle = (typeof NAVBAR_LINK_STYLES)[number];

export interface NavbarOptions {
  variant?: NavbarVariant;
  /** "sticky" stays at the top while scrolling. "fixed" too, but takes no room in the page. */
  position?: NavbarPosition;
  size?: NavbarSize;
  /** Largest width of the content. The bar itself is always as wide as the page. */
  maxWidth?: NavbarWidth;
  linkStyle?: NavbarLinkStyle;
  collapseBelow?: NavbarBreakpoint;
  /** Line below the bar. */
  bordered?: boolean;
  /** Shadow once the page is scrolled. */
  elevateOnScroll?: boolean;
  /** Slide away when scrolling down, come back when scrolling up. */
  hideOnScroll?: boolean;
}

export type ResolvedNavbarOptions = Required<NavbarOptions>;

export const NAVBAR_DEFAULTS: ResolvedNavbarOptions = {
  variant: "solid",
  position: "static",
  size: "md",
  maxWidth: "full",
  linkStyle: "pill",
  collapseBelow: "md",
  bordered: true,
  elevateOnScroll: false,
  hideOnScroll: false,
};

/** Texts, for translation. */
export interface NavbarLabels {
  openMenu: string;
  closeMenu: string;
  skip: string;
}
export const NAVBAR_LABELS: NavbarLabels = {
  openMenu: "Open menu",
  closeMenu: "Close menu",
  skip: "Skip to content",
};

export const NAVBAR_CLASS = "nexa-navbar";
export const NAVBAR_MENU_ICON_PATH = "M4 7h16M4 12h16M4 17h16";
export const NAVBAR_CLOSE_ICON_PATH = "M6 6l12 12M18 6L6 18";

export function resolveNavbarOptions(options: NavbarOptions = {}): ResolvedNavbarOptions {
  return resolveOptions(NAVBAR_DEFAULTS, options);
}

export function getNavbarClassName(options: NavbarOptions = {}, open = false): string {
  const o = resolveNavbarOptions(options);
  return cx(
    NAVBAR_CLASS,
    `${NAVBAR_CLASS}--${o.variant}`,
    `${NAVBAR_CLASS}--${o.position}`,
    `${NAVBAR_CLASS}--${o.size}`,
    `${NAVBAR_CLASS}--links-${o.linkStyle}`,
    o.collapseBelow !== "never" && `${NAVBAR_CLASS}--collapse-${o.collapseBelow}`,
    o.maxWidth !== "full" && `${NAVBAR_CLASS}--max-${o.maxWidth}`,
    o.bordered && `${NAVBAR_CLASS}--bordered`,
    o.elevateOnScroll && `${NAVBAR_CLASS}--elevate`,
    open && `${NAVBAR_CLASS}--open`,
  );
}

export function getNavbarToggleAttributes(
  open: boolean,
  contentId: string,
  labels: Pick<NavbarLabels, "openMenu" | "closeMenu"> = NAVBAR_LABELS,
) {
  return {
    "aria-expanded": open ? ("true" as const) : ("false" as const),
    "aria-controls": contentId,
    "aria-label": open ? labels.closeMenu : labels.openMenu,
  };
}

export function getNavbarLinkAttributes(state: { active?: boolean; disabled?: boolean } = {}) {
  return {
    className: cx(`${NAVBAR_CLASS}__link`, state.active && `${NAVBAR_CLASS}__link--active`),
    "aria-current": state.active ? ("page" as const) : undefined,
    "aria-disabled": state.disabled ? ("true" as const) : undefined,
  };
}

/** Classes of a part that goes behind the toggle on a narrow bar, or stays. */
export function getNavbarPartClassName(part: "nav" | "actions", collapse: boolean, align?: string): string {
  return cx(
    `${NAVBAR_CLASS}__${part}`,
    align && align !== "start" && `${NAVBAR_CLASS}__${part}--${align}`,
    collapse && `${NAVBAR_CLASS}__collapse`,
  );
}

/** Should the bar be hidden? Undefined: leave it as it is. */
export function getNavbarHidden(top: number, previous: number, height: number): boolean | undefined {
  // Near the top it always shows. Phones also report positions above the top while bouncing.
  if (top <= height) return false;
  if (Math.abs(top - previous) < 4) return undefined;
  return top > previous;
}

/** The header element (a real HTMLElement fits). */
export interface NavbarElement extends EventSource {
  readonly offsetHeight: number;
  contains(node: never): boolean;
  matches(selector: string): boolean;
  querySelector(selector: string): unknown;
  toggleAttribute(name: string, force?: boolean): boolean;
}

/** What scrolls: the window, or an element around the bar. */
export interface NavbarScroller extends EventSource {
  readonly scrollY?: number;
  readonly scrollTop?: number;
}

/** The nearest scrolling element around `element`, or undefined for the page itself. */
export function getScrollParent<T>(
  element: T,
  getOverflow: (element: T) => string,
  getParent: (element: T) => T | null | undefined,
): T | undefined {
  for (let node = getParent(element); node; node = getParent(node)) {
    if (/auto|scroll|overlay/.test(getOverflow(node))) return node;
  }
  return undefined;
}

export interface AttachNavbarOptions {
  getOptions: () => NavbarOptions;
  scroller: NavbarScroller;
  isOpen: () => boolean;
  /** Escape was pressed or a link was followed. */
  onClose: () => void;
}

/** Scrolling, Escape and closing after a link. Returns the cleanup. */
export function attachNavbar(element: NavbarElement, options: AttachNavbarOptions): () => void {
  const { getOptions, scroller, isOpen, onClose } = options;
  const getTop = () => scroller.scrollY ?? scroller.scrollTop ?? 0;
  let previous = getTop();

  const onScroll = () => {
    const o = resolveNavbarOptions(getOptions());
    const top = getTop();
    element.toggleAttribute("data-scrolled", top > 0);
    const hidden = getNavbarHidden(top, previous, element.offsetHeight);
    if (hidden === undefined) return;
    previous = top;
    // Never take away what the user is in.
    const busy = isOpen() || element.matches(":focus-within");
    element.toggleAttribute("data-hidden", o.hideOnScroll && o.position !== "static" && hidden && !busy);
  };
  const onFocusIn = () => void element.toggleAttribute("data-hidden", false);
  const onKeyDown = (event: { key: string; defaultPrevented: boolean; preventDefault(): void }) => {
    if (event.key !== Keys.Escape || event.defaultPrevented || !isOpen()) return;
    event.preventDefault();
    onClose();
    (element.querySelector(`.${NAVBAR_CLASS}__toggle`) as { focus(): void } | null)?.focus();
  };
  const onClick = (event: { target: { closest?(selector: string): unknown } }) => {
    if (isOpen() && event.target.closest?.(`a.${NAVBAR_CLASS}__link`)) onClose();
  };

  onScroll();
  scroller.addEventListener("scroll", onScroll);
  element.addEventListener("focusin", onFocusIn);
  element.addEventListener("keydown", onKeyDown);
  element.addEventListener("click", onClick);
  return () => {
    scroller.removeEventListener("scroll", onScroll);
    element.removeEventListener("focusin", onFocusIn);
    element.removeEventListener("keydown", onKeyDown);
    element.removeEventListener("click", onClick);
  };
}
