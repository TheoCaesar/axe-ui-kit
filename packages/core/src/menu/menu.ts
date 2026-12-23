import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import type { FocusableElement } from "../utils/focus";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";
import { delay } from "../utils/timer";

/**
 * Headless Menu (a "dropdown menu" of actions), following the APG patterns:
 * https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
 * https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
 *
 * Anatomy:
 *
 *   button                              the trigger, aria-haspopup="menu", aria-expanded
 *   div.nexa-menu                        role="menu", in <body>, placed by positionFloating
 *     div.nexa-menu__group               role="group" with an optional .nexa-menu__group-label
 *     button.nexa-menu__item             role="menuitem" / "menuitemcheckbox" / "menuitemradio"
 *       span.nexa-menu__item-indicator   ✓ or • of checkbox and radio items
 *       span.nexa-menu__item-icon        optional icon
 *       span.nexa-menu__item-label       the text
 *       span.nexa-menu__item-shortcut    optional hint such as "Ctrl+C"
 *       span.nexa-menu__item-chevron     on items that open a submenu
 *     div.nexa-menu__separator           role="separator"
 *
 * Keyboard: Up/Down move (and wrap), Home/End jump, typing jumps to the item
 * that starts with those letters, Enter/Space activate, Right/Left open and
 * close a submenu, Escape closes one level, Tab closes everything. The item
 * under the mouse gets focus, so there is never a second highlight.
 *
 * All of that lives in `attachMenu`, which listens on the menu element. The
 * wrappers only render items and react to its callbacks.
 */

export const MENU_SIZES = ["sm", "md"] as const;
export const MENU_ITEM_COLORS = ["neutral", "success", "warning", "danger"] as const;

export type MenuSize = (typeof MENU_SIZES)[number];
export type MenuItemColor = (typeof MENU_ITEM_COLORS)[number];
/** Which item gets focus when a menu opens. "none" focuses the menu itself (opened with the mouse). */
export type MenuInitialFocus = "first" | "last" | "none";
export type MenuItemType = "item" | "checkbox" | "radio";

export interface MenuOptions {
  size?: MenuSize;
  /** Up/Down wrap around at the ends. */
  loop?: boolean;
  /** At least as wide as the trigger. */
  matchTriggerWidth?: boolean;
}

export const MENU_DEFAULTS: Required<MenuOptions> = { size: "md", loop: true, matchTriggerWidth: false };

export const MENU_CLASS = "nexa-menu";
/** Wait before a submenu opens on hover, in ms. */
export const SUBMENU_OPEN_DELAY = 120;
/** How long the pointer may rest on another item on its way into an open submenu, in ms. */
export const SUBMENU_GRACE = 250;

export function getMenuClassName(options: MenuOptions = {}): string {
  const o = resolveOptions(MENU_DEFAULTS, options);
  return cx(MENU_CLASS, `${MENU_CLASS}--${o.size}`, o.matchTriggerWidth && `${MENU_CLASS}--match-trigger`);
}

export function getMenuItemClassName(options: { color?: MenuItemColor; inset?: boolean } = {}): string {
  const { color = "neutral", inset = false } = options;
  return cx(
    `${MENU_CLASS}__item`,
    color !== "neutral" && `${MENU_CLASS}__item--${color}`,
    inset && `${MENU_CLASS}__item--inset`,
  );
}

export interface MenuIds {
  trigger: string;
  menu: string;
}

export function getMenuIds(baseId: string): MenuIds {
  return { trigger: `${baseId}-trigger`, menu: `${baseId}-menu` };
}

export function getMenuAttributes(ids: MenuIds) {
  return {
    id: ids.menu,
    role: "menu" as const,
    tabIndex: -1 as const,
    "aria-orientation": "vertical" as const,
    "data-state": "open" as const,
  };
}

/** For the button that opens a menu, and for items that open a submenu. */
export function getMenuTriggerAttributes(open: boolean, ids: MenuIds) {
  return {
    "aria-haspopup": "menu" as const,
    "aria-expanded": open ? ("true" as const) : ("false" as const),
    "aria-controls": open ? ids.menu : undefined,
    "data-state": open ? ("open" as const) : ("closed" as const),
  };
}

const ITEM_ROLES = { item: "menuitem", checkbox: "menuitemcheckbox", radio: "menuitemradio" } as const;

/** Items leave the Tab order (tabIndex -1); arrow keys move between them. */
export function getMenuItemAttributes(
  options: { type?: MenuItemType; checked?: boolean; disabled?: boolean } = {},
) {
  const { type = "item", checked = false, disabled = false } = options;
  return {
    role: ITEM_ROLES[type],
    tabIndex: -1 as const,
    "aria-checked": type === "item" ? undefined : checked ? ("true" as const) : ("false" as const),
    "aria-disabled": disabled ? ("true" as const) : undefined,
    "data-disabled": disabled ? "" : undefined,
  };
}

/** SVG path data (24×24, 2px stroke) shared by both frameworks. */
export const MENU_CHECK_ICON_PATH = "M20 6 9 17l-5-5";
export const MENU_CHEVRON_ICON_PATH = "m9 18 6-6-6-6";

/** Keys that open the menu from its trigger. Enter and Space are a normal button click. */
export function getMenuTriggerKeyFocus(key: string): MenuInitialFocus | null {
  if (key === Keys.ArrowDown) return "first";
  if (key === Keys.ArrowUp) return "last";
  return null;
}

/** A click from the keyboard (or a screen reader) has `detail` 0; it should focus the first item. */
export function getMenuClickFocus(event: { readonly detail: number }): MenuInitialFocus {
  return event.detail === 0 ? "first" : "none";
}

/** Index to move to. `current` is -1 when no item has focus. Returns -1 when there is nowhere to go. */
export function getNextMenuIndex(
  count: number,
  current: number,
  action: "next" | "prev" | "first" | "last",
  loop = true,
): number {
  if (count === 0) return -1;
  if (action === "first") return 0;
  if (action === "last") return count - 1;
  if (current === -1) return action === "next" ? 0 : count - 1;
  const next = current + (action === "next" ? 1 : -1);
  if (next >= 0 && next < count) return next;
  return loop ? (next + count) % count : current;
}

/**
 * Typing to find an item: the next label that starts with `search`. The same
 * letter again and again cycles through the items starting with it.
 */
export function getTypeaheadIndex(labels: readonly string[], search: string, current: number): number {
  const chars = [...search.toLowerCase()];
  if (chars.length === 0) return -1;
  const repeated = chars.every((c) => c === chars[0]);
  const query = repeated ? chars[0]! : chars.join("");
  // One letter: start after the current item. More: the current item may still match.
  const start = current === -1 ? 0 : repeated ? current + 1 : current;
  for (let i = 0; i < labels.length; i++) {
    const index = (start + i) % labels.length;
    if (labels[index]!.trim().toLowerCase().startsWith(query)) return index;
  }
  return -1;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Is the pointer on its way from a submenu's item into the submenu? The path
 * is usually diagonal and crosses other items, which must not close it. True
 * inside the triangle between `from` (where the pointer left the item) and the
 * two near corners of the submenu.
 */
export function isHeadingToSubmenu(
  pointer: Point,
  from: Point,
  submenu: { left: number; right: number; top: number; bottom: number },
): boolean {
  const nearX = submenu.left >= from.x ? submenu.left : submenu.right;
  // A few px of slack, because pointers wobble.
  const a: Point = { x: from.x + (nearX >= from.x ? -4 : 4), y: from.y };
  const b: Point = { x: nearX, y: submenu.top - 4 };
  const c: Point = { x: nearX, y: submenu.bottom + 4 };
  const cross = (p: Point, q: Point) => (q.x - p.x) * (pointer.y - p.y) - (q.y - p.y) * (pointer.x - p.x);
  const d1 = cross(a, b);
  const d2 = cross(b, c);
  const d3 = cross(c, a);
  return (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0);
}

/** The parts of an item's HTMLElement used here. */
interface MenuItemElement extends FocusableElement {
  readonly id: string;
  readonly textContent: string | null;
  getAttribute(name: string): string | null;
  querySelector(selector: string): { readonly textContent: string | null } | null;
  click(): void;
  contains(node: never): boolean;
}

/** The parts of the menu's HTMLElement used here. */
export interface MenuElement extends FocusableElement, EventSource {
  contains(node: never): boolean;
  querySelectorAll(selector: string): ArrayLike<unknown>;
  readonly ownerDocument: {
    readonly activeElement: unknown;
    getElementById(id: string): {
      getBoundingClientRect(): { left: number; right: number; top: number; bottom: number };
    } | null;
  } | null;
}

export interface AttachMenuOptions {
  /** True when this menu was opened by an item of another menu. */
  submenu?: boolean;
  initialFocus?: MenuInitialFocus;
  getLoop?: () => boolean;
  dir?: "ltr" | "rtl";
  /** Close only this menu (ArrowLeft in a submenu). */
  onClose: () => void;
  /** Tab was pressed: close the whole tree and continue from the trigger. */
  onTab: (shiftKey: boolean) => void;
  /**
   * Which submenu should be open: the `id` of the item that owns it, or null
   * for none. `focus` says whether its first item should get focus.
   */
  onSubmenuChange: (itemId: string | null, focus: MenuInitialFocus) => void;
}

const ITEM_SELECTOR = '[role^="menuitem"]';
const isEnabled = (item: MenuItemElement) => item.getAttribute("aria-disabled") !== "true";
const hasSubmenu = (item: MenuItemElement) => item.getAttribute("aria-haspopup") === "menu";
const isExpanded = (item: MenuItemElement) => item.getAttribute("aria-expanded") === "true";

function getItemText(item: MenuItemElement): string {
  return (
    item.getAttribute("data-text-value") ??
    item.querySelector(`.${MENU_CLASS}__item-label`)?.textContent ??
    item.textContent ??
    ""
  );
}

/** Adds keyboard, typeahead and mouse behaviour to an open menu. Returns the teardown. */
export function attachMenu(menu: MenuElement, options: AttachMenuOptions): () => void {
  const { submenu = false, initialFocus = "none", dir = "ltr", onClose, onTab, onSubmenuChange } = options;
  const getItems = () =>
    (Array.from(menu.querySelectorAll(ITEM_SELECTOR)) as MenuItemElement[]).filter(isEnabled);
  const getActive = () => menu.ownerDocument?.activeElement ?? null;
  const focus = (el: FocusableElement | undefined, preventScroll = false) => el?.focus({ preventScroll });

  let search = "";
  let searchedAt = 0;
  let cancelTimer: (() => void) | null = null;
  let leftItemAt: Point | null = null;
  const cancel = () => {
    cancelTimer?.();
    cancelTimer = null;
  };

  const onKeyDown = (event: {
    readonly key: string;
    readonly shiftKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
    readonly altKey: boolean;
    preventDefault(): void;
  }) => {
    const { key } = event;
    const items = getItems();
    const current = items.indexOf(getActive() as MenuItemElement);
    const item = items[current];
    const go = (action: "next" | "prev" | "first" | "last") => {
      event.preventDefault();
      cancel();
      focus(items[getNextMenuIndex(items.length, current, action, options.getLoop?.() ?? true)]);
    };
    if (key === Keys.ArrowDown) return go("next");
    if (key === Keys.ArrowUp) return go("prev");
    if (key === Keys.Home) return go("first");
    if (key === Keys.End) return go("last");
    if (key === Keys.Tab) {
      event.preventDefault();
      return onTab(event.shiftKey);
    }
    if (key === (dir === "rtl" ? Keys.ArrowLeft : Keys.ArrowRight)) {
      if (item && hasSubmenu(item)) {
        event.preventDefault();
        onSubmenuChange(item.id, "first");
      }
      return;
    }
    if (key === (dir === "rtl" ? Keys.ArrowRight : Keys.ArrowLeft)) {
      if (submenu) {
        event.preventDefault();
        onClose();
      }
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const now = Date.now();
    if (now - searchedAt > 700) search = "";
    if (key === Keys.Space && search === "") {
      // Buttons click on Space by themselves; links don't.
      if (item?.getAttribute("href") != null) {
        event.preventDefault();
        item.click();
      }
      return;
    }
    if (key.length !== 1) return;
    event.preventDefault();
    search += key;
    searchedAt = now;
    focus(items[getTypeaheadIndex(items.map(getItemText), search, current)]);
  };

  const highlight = (item: MenuItemElement) => {
    cancel();
    if (getActive() !== item) focus(item, true);
    if (hasSubmenu(item)) {
      if (isExpanded(item)) return;
      onSubmenuChange(null, "none");
      cancelTimer = delay(() => onSubmenuChange(item.id, "none"), SUBMENU_OPEN_DELAY);
    } else {
      onSubmenuChange(null, "none");
    }
  };

  const onPointerMove = (event: {
    readonly pointerType: string;
    readonly target: unknown;
    readonly clientX: number;
    readonly clientY: number;
  }) => {
    if (event.pointerType === "touch") return;
    const items = getItems();
    const item = items.find((candidate) => candidate.contains(event.target as never));
    const pointer = { x: event.clientX, y: event.clientY };
    const owner = items.find((candidate) => hasSubmenu(candidate) && isExpanded(candidate));
    if (item && item === owner) {
      leftItemAt = pointer;
      cancel();
      if (getActive() !== item) focus(item, true);
      return;
    }
    if (!item) return;
    const panelId = owner?.getAttribute("aria-controls");
    const panel = panelId ? menu.ownerDocument?.getElementById(panelId) : null;
    if (panel && leftItemAt && isHeadingToSubmenu(pointer, leftItemAt, panel.getBoundingClientRect())) {
      // On the way into the submenu. Only if the pointer rests here is this item meant.
      cancel();
      cancelTimer = delay(() => highlight(item), SUBMENU_GRACE);
      return;
    }
    if (getActive() !== item || owner) highlight(item);
  };

  const onPointerLeave = (event: { readonly pointerType: string }) => {
    if (event.pointerType === "touch") return;
    cancel();
    // No item is under the mouse any more: drop the highlight but keep the keyboard working.
    const active = getActive();
    const open = getItems().some((item) => hasSubmenu(item) && isExpanded(item));
    if (!open && active !== menu && menu.contains(active as never)) focus(menu, true);
  };

  const onClick = (event: { readonly target: unknown; readonly detail: number }) => {
    const item = getItems().find((candidate) => candidate.contains(event.target as never));
    if (item && hasSubmenu(item)) {
      cancel();
      onSubmenuChange(item.id, getMenuClickFocus(event));
    }
  };

  menu.addEventListener("keydown", onKeyDown);
  menu.addEventListener("pointermove", onPointerMove);
  menu.addEventListener("pointerleave", onPointerLeave);
  menu.addEventListener("click", onClick);

  if (initialFocus === "none") {
    // A submenu opened by hovering leaves focus on its item.
    if (!submenu) focus(menu, true);
  } else {
    const items = getItems();
    focus(items[initialFocus === "first" ? 0 : items.length - 1] ?? menu, true);
  }

  return () => {
    cancel();
    menu.removeEventListener("keydown", onKeyDown);
    menu.removeEventListener("pointermove", onPointerMove);
    menu.removeEventListener("pointerleave", onPointerLeave);
    menu.removeEventListener("click", onClick);
  };
}
