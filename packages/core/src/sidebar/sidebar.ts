import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import {
  getFocusTrapTarget,
  getTabbables,
  type FocusContainer,
  type FocusDocument,
  type FocusableElement,
} from "../utils/focus";
import { layerStack, openLayer } from "../utils/layer";
import { resolveOptions } from "../utils/resolve";
import { lockScroll, type ScrollLockTarget } from "../utils/scroll-lock";

/**
 * Headless Sidebar: the navigation next to the content of an app. Wide enough,
 * it stands beside the content and can shrink to a strip of icons or go away.
 * On a narrow layout it slides over the content, like a drawer.
 *
 * Anatomy:
 *
 *   div.nexa-sidebar-layout            holds both; data-narrow, data-collapsed, data-open
 *     div.nexa-sidebar-layer           the dimmed layer on a narrow layout, else only a wrapper
 *       div.nexa-sidebar               role="dialog" while it is open over the content
 *         .nexa-sidebar__header
 *         nav.nexa-sidebar__content    aria-label
 *           .nexa-sidebar__group
 *             button|div.nexa-sidebar__group-label
 *             ul.nexa-sidebar__list
 *               li > a|button.nexa-sidebar__button    __icon, __label, __badge
 *               li > button[aria-expanded] + ul.nexa-sidebar__sub
 *         .nexa-sidebar__footer
 *     main.nexa-sidebar-main
 *
 * "Narrow" is measured on the layout, not on the screen, so it also works in a
 * part of a page.
 */

export const SIDEBAR_SIDES = ["start", "end"] as const;
export const SIDEBAR_VARIANTS = ["plain", "muted", "floating", "inset"] as const;
export const SIDEBAR_COLLAPSE_MODES = ["icons", "hidden", "none"] as const;
export const SIDEBAR_SIZES = ["sm", "md", "lg"] as const;

export type SidebarSide = (typeof SIDEBAR_SIDES)[number];
/** "plain" and "muted": against the edge. "floating": a card. "inset": the content is the card. */
export type SidebarVariant = (typeof SIDEBAR_VARIANTS)[number];
/** What is left when collapsed: a strip of icons or nothing. "none": it can't collapse. */
export type SidebarCollapseMode = (typeof SIDEBAR_COLLAPSE_MODES)[number];
export type SidebarSize = (typeof SIDEBAR_SIZES)[number];

export interface SidebarOptions {
  side?: SidebarSide;
  variant?: SidebarVariant;
  collapsible?: SidebarCollapseMode;
  /** Height of the rows. */
  size?: SidebarSize;
}

export const SIDEBAR_DEFAULTS: Required<SidebarOptions> = {
  side: "start",
  variant: "plain",
  collapsible: "icons",
  size: "md",
};

/** A layout narrower than this (in px) shows the sidebar over the content. */
export const SIDEBAR_NARROW_BELOW = 768;
export const SIDEBAR_SHORTCUT = "mod+b";

/** Texts, for translation. */
export interface SidebarLabels {
  open: string;
  close: string;
}
export const SIDEBAR_LABELS: SidebarLabels = { open: "Open sidebar", close: "Close sidebar" };

export const SIDEBAR_CLASS = "nexa-sidebar";
export const SIDEBAR_LAYOUT_CLASS = "nexa-sidebar-layout";
export const SIDEBAR_TRIGGER_ICON_PATH =
  "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16";
export const SIDEBAR_CHEVRON_ICON_PATH = "M9 6l6 6-6 6";

export function resolveSidebarOptions(options: SidebarOptions = {}): Required<SidebarOptions> {
  return resolveOptions(SIDEBAR_DEFAULTS, options);
}

export interface SidebarState {
  /** The layout is narrow: the sidebar opens over the content. */
  narrow: boolean;
  /** Collapsed, when there is room for it. */
  collapsed: boolean;
  /** Open over the content, on a narrow layout. */
  open: boolean;
}

/** Can the sidebar be used at the moment? (A strip of icons can.) */
export function isSidebarShown(state: SidebarState, options: SidebarOptions = {}): boolean {
  if (state.narrow) return state.open;
  return !state.collapsed || resolveSidebarOptions(options).collapsible !== "hidden";
}

/** Is it a strip of icons at the moment? */
export function isSidebarRail(state: SidebarState, options: SidebarOptions = {}): boolean {
  return !state.narrow && state.collapsed && resolveSidebarOptions(options).collapsible === "icons";
}

/** What the trigger does: open or close over the content, or collapse and expand. */
export function getSidebarToggle(
  state: SidebarState,
): { type: "open"; value: boolean } | { type: "collapsed"; value: boolean } {
  return state.narrow ? { type: "open", value: !state.open } : { type: "collapsed", value: !state.collapsed };
}

export function getSidebarLayerClassName(options: SidebarOptions, state: SidebarState): string {
  const o = resolveSidebarOptions(options);
  const layer = `${SIDEBAR_CLASS}-layer`;
  const collapsed = !state.narrow && state.collapsed && o.collapsible !== "none";
  return cx(
    layer,
    `${layer}--${o.side}`,
    `${layer}--${o.variant}`,
    `${layer}--${o.size}`,
    state.narrow && `${layer}--over`,
    state.narrow && state.open && `${layer}--open`,
    collapsed && `${layer}--${o.collapsible}`,
  );
}

/** Attributes of the panel. Over the content it is a modal dialog. */
export function getSidebarAttributes(id: string, state: SidebarState, label: string) {
  const modal = state.narrow && state.open;
  return {
    id,
    role: modal ? ("dialog" as const) : undefined,
    "aria-modal": modal ? ("true" as const) : undefined,
    "aria-label": modal ? label : undefined,
    tabIndex: modal ? (-1 as const) : undefined,
  };
}

export function getSidebarTriggerAttributes(
  id: string,
  shown: boolean,
  labels: SidebarLabels = SIDEBAR_LABELS,
) {
  return {
    "aria-controls": id,
    "aria-expanded": shown ? ("true" as const) : ("false" as const),
    "aria-label": shown ? labels.close : labels.open,
  };
}

export function getSidebarButtonAttributes(state: { active?: boolean; disabled?: boolean } = {}) {
  return {
    className: cx(`${SIDEBAR_CLASS}__button`, state.active && `${SIDEBAR_CLASS}__button--active`),
    "aria-current": state.active ? ("page" as const) : undefined,
    "aria-disabled": state.disabled ? ("true" as const) : undefined,
  };
}

declare const ResizeObserver:
  | (new (callback: (entries: Array<{ contentRect: { width: number } }>) => void) => {
      observe(node: unknown): void;
      disconnect(): void;
    })
  | undefined;

/** Tells whether an element is narrower than the breakpoint, now and after every change. Returns the cleanup. */
export function watchNarrow(
  element: unknown,
  getBreakpoint: () => number,
  onChange: (narrow: boolean) => void,
): () => void {
  if (typeof ResizeObserver === "undefined") return () => {};
  const observer = new ResizeObserver((entries) => {
    const width = entries[entries.length - 1]?.contentRect.width ?? 0;
    // 0: hidden, e.g. in a closed tab. That says nothing about the room there is.
    if (width > 0) onChange(width < getBreakpoint());
  });
  observer.observe(element);
  return () => observer.disconnect();
}

export interface SidebarDocument extends FocusDocument, EventSource {
  readonly body: ScrollLockTarget;
}

/** While the sidebar is open over the content: focus stays inside, the page can't scroll, Escape closes. */
export function openSidebarLayer(
  doc: SidebarDocument,
  panel: FocusContainer,
  options: { id: string; onClose: () => void },
): () => void {
  const previous = doc.activeElement as (FocusableElement & { isConnected?: boolean }) | null;
  const closeLayer = openLayer(doc, { id: options.id, element: panel, onEscape: options.onClose });
  const unlock = lockScroll(doc.body);
  const onKeyDown = (event: {
    key: string;
    shiftKey: boolean;
    defaultPrevented: boolean;
    preventDefault(): void;
  }) => {
    if (event.key !== "Tab" || event.defaultPrevented || !layerStack.isTopmost(options.id)) return;
    const target = getFocusTrapTarget(getTabbables(panel), doc.activeElement, event.shiftKey, panel);
    if (!target) return;
    event.preventDefault();
    target.focus();
  };
  doc.addEventListener("keydown", onKeyDown);
  panel.focus({ preventScroll: true });
  return () => {
    closeLayer();
    unlock();
    doc.removeEventListener("keydown", onKeyDown);
    if (previous?.isConnected) previous.focus({ preventScroll: true });
  };
}

interface SidebarTipTarget {
  closest(selector: string): SidebarTipTarget | null;
  querySelector(selector: string): SidebarTipTarget | null;
  matches(selector: string): boolean;
  toggleAttribute(name: string, force?: boolean): boolean;
  getBoundingClientRect(): { left: number; right: number; top: number; height: number };
  readonly style: { setProperty(name: string, value: string): void };
}

/**
 * In a strip of icons the text of a row shows next to it, on hover and on
 * keyboard focus. It is the row's own label, moved out by CSS (`data-tip`),
 * so there is nothing extra for screen readers.
 */
export function attachSidebarTips(panel: EventSource, isRail: () => boolean): () => void {
  let shown: SidebarTipTarget | null = null;
  const hide = () => {
    shown?.toggleAttribute("data-tip", false);
    shown = null;
  };
  const show = (event: { target: SidebarTipTarget; type: string }) => {
    const button = event.target.closest(`.${SIDEBAR_CLASS}__button`);
    if (button && button === shown) return;
    hide();
    if (!button || !isRail()) return;
    if (event.type === "focusin" && !button.matches(":focus-visible")) return;
    const label = button.querySelector(`.${SIDEBAR_CLASS}__label`);
    if (!label) return;
    const box = button.getBoundingClientRect();
    label.style.setProperty("--_tip-left", `${box.left}px`);
    label.style.setProperty("--_tip-right", `${box.right}px`);
    label.style.setProperty("--_tip-top", `${box.top + box.height / 2}px`);
    button.toggleAttribute("data-tip", true);
    shown = button;
  };
  const events: Array<[string, Parameters<EventSource["addEventListener"]>[1], boolean?]> = [
    ["pointerover", show],
    ["focusin", show],
    ["pointerleave", hide],
    ["focusout", hide],
    ["click", hide],
    ["scroll", hide, true],
  ];
  for (const [type, listener, capture] of events) panel.addEventListener(type, listener, capture);
  return () => {
    hide();
    for (const [type, listener, capture] of events) panel.removeEventListener(type, listener, capture);
  };
}
