import type { EventSource } from "../utils/events";
import type { FloatingReference } from "../utils/floating";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless MegaMenu: a button in a navigation that opens a large panel with
 * groups of links. Made for in a Navbar, but it works in any list of links.
 *
 * It is a "disclosure", not role="menu": the panel holds normal links, so Tab
 * and the screen reader's list of links just work.
 * https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
 *
 *   li.nexa-mega-menu
 *     button.nexa-navbar__link.nexa-mega-menu__trigger   aria-expanded, aria-controls
 *     div.nexa-mega-menu__panel                          only while open
 *       div.nexa-mega-menu__content
 *         div.nexa-mega-menu__groups
 *           div.nexa-mega-menu__group
 *             p.nexa-mega-menu__heading
 *             ul > li > a.nexa-mega-menu__link           icon, title, badge, description
 *         div.nexa-mega-menu__aside                    a picture, news, a button
 *       div.nexa-mega-menu__footer
 *
 * In a narrow Navbar the panel opens between the links instead of over the page.
 *
 * Keyboard: Enter or Space opens, Down goes into the panel, the arrow keys go
 * from link to link, Left and Right on the button go to the one next to it,
 * Escape closes.
 */

export const MEGA_MENU_WIDTHS = ["full", "auto", "sm", "md", "lg"] as const;
export const MEGA_MENU_ALIGNS = ["start", "center", "end"] as const;
export const MEGA_MENU_OPEN_ON = ["click", "hover"] as const;
export type MegaMenuWidth = (typeof MEGA_MENU_WIDTHS)[number];
export type MegaMenuAlign = (typeof MEGA_MENU_ALIGNS)[number];
export type MegaMenuOpenOn = (typeof MEGA_MENU_OPEN_ON)[number];

export interface MegaMenuOptions {
  /** "full": as wide as the bar. "auto": what the content needs. */
  width?: MegaMenuWidth;
  /** Which side of the button it lines up with. Not for "full". */
  align?: MegaMenuAlign;
  /** Groups next to each other. Fewer when there is no room. */
  columns?: number;
  /** "hover" also opens for the mouse. A click always works. */
  openOn?: MegaMenuOpenOn;
  /** A thin line around the panel. */
  bordered?: boolean;
}

export const MEGA_MENU_CLASS = "nexa-mega-menu";
export const MEGA_MENU_ICON_PATH = "m6 9 6 6 6-6";
export const MEGA_MENU_OPEN_DELAY = 120;
export const MEGA_MENU_CLOSE_DELAY = 250;

export function getMegaMenuPanelClassName(options: MegaMenuOptions = {}, inline = false): string {
  const { width = "full", bordered } = options;
  return cx(
    `${MEGA_MENU_CLASS}__panel`,
    `${MEGA_MENU_CLASS}__panel--${width}`,
    inline && `${MEGA_MENU_CLASS}__panel--inline`,
    bordered && `${MEGA_MENU_CLASS}__panel--bordered`,
  );
}

interface MegaElement extends FloatingReference {
  closest(selector: string): unknown;
}

/** Is this button in the menu of a narrow Navbar? Then there is no room to float. */
export function isInCollapsedNavbar(trigger: MegaElement, getDisplay: (element: unknown) => string): boolean {
  if (!trigger.closest(".nexa-navbar__collapse")) return false;
  const bar = trigger.closest(".nexa-navbar") as { querySelector(selector: string): unknown } | null;
  const toggle = bar?.querySelector(".nexa-navbar__toggle");
  return !!toggle && getDisplay(toggle) !== "none";
}

/** What the panel goes next to: the whole bar for "full", else the button. */
export function getMegaMenuReference(trigger: MegaElement, options: MegaMenuOptions = {}): FloatingReference {
  if ((options.width ?? "full") !== "full") return trigger;
  return (trigger.closest(".nexa-navbar") ?? trigger.closest("nav") ?? trigger) as FloatingReference;
}

interface LinkElement {
  focus(): void;
}
interface MegaRoot extends EventSource {
  querySelectorAll(selector: string): ArrayLike<unknown>;
  querySelector(selector: string): unknown;
  closest(selector: string): unknown;
}
interface KeyLike {
  readonly key: string;
  readonly target: unknown;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
  stopPropagation(): void;
}

export interface AttachMegaMenuOptions {
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  isRtl: () => boolean;
}

const FIELDS = "input, textarea, select, [contenteditable]";

/** The keys, and closing after a link. `root` holds the button and the panel. Returns the cleanup. */
export function attachMegaMenu(root: MegaRoot, options: AttachMegaMenuOptions): () => void {
  const getTrigger = () => root.querySelector(`.${MEGA_MENU_CLASS}__trigger`) as LinkElement | null;
  const getLinks = () =>
    Array.from(
      root.querySelectorAll(`.${MEGA_MENU_CLASS}__panel :is(a[href], button:not(:disabled))`),
    ) as LinkElement[];
  const onKeyDown = (event: KeyLike) => {
    if (event.defaultPrevented) return;
    const trigger = getTrigger();
    const target = event.target as LinkElement & { closest(selector: string): unknown };
    if (event.key === Keys.Escape && options.isOpen()) {
      event.preventDefault();
      // Not the Navbar around it.
      event.stopPropagation();
      options.setOpen(false);
      trigger?.focus();
      return;
    }
    if (target.closest(FIELDS)) return;
    const links = getLinks();
    if (target === trigger) {
      if (event.key === Keys.ArrowDown && links.length) {
        event.preventDefault();
        links[0]!.focus();
      }
      const step = event.key === Keys.ArrowRight ? 1 : event.key === Keys.ArrowLeft ? -1 : 0;
      if (!step) return;
      const list = root.closest("ul, ol") as MegaRoot | null;
      const all = Array.from(
        list?.querySelectorAll(":scope > li > :is(a[href], button)") ?? [],
      ) as LinkElement[];
      const next = all[all.indexOf(trigger) + (options.isRtl() ? -step : step)];
      if (!next) return;
      event.preventDefault();
      next.focus();
      return;
    }
    const index = links.indexOf(target);
    if (index === -1) return;
    const to =
      event.key === Keys.ArrowDown || event.key === Keys.ArrowRight
        ? index + 1
        : event.key === Keys.ArrowUp || event.key === Keys.ArrowLeft
          ? index - 1
          : event.key === Keys.Home
            ? 0
            : event.key === Keys.End
              ? links.length - 1
              : null;
    if (to === null) return;
    event.preventDefault();
    if (to < 0) trigger?.focus();
    else links[to]?.focus();
  };
  const onClick = (event: { readonly target: unknown }) => {
    const link = (event.target as { closest(selector: string): unknown }).closest(
      `.${MEGA_MENU_CLASS}__panel a[href]`,
    );
    if (link) options.setOpen(false);
  };
  const onFocusOut = (event: { readonly relatedTarget: unknown }) => {
    const next = event.relatedTarget;
    // Without a next element the focus only left the window.
    if (next && options.isOpen() && !(root as unknown as { contains(node: unknown): boolean }).contains(next))
      options.setOpen(false);
  };
  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("click", onClick);
  root.addEventListener("focusout", onFocusOut);
  return () => {
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("click", onClick);
    root.removeEventListener("focusout", onFocusOut);
  };
}
