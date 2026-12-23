import type { EventSource } from "../utils/events";
import { DATA_TABLE_DEFAULT_MIN_WIDTH } from "./data-table";

/**
 * What a DataTable does with the mouse, the finger and the real sizes on
 * screen. It works on attributes in the header, so the wrappers only have to
 * render them:
 *
 *   th[data-column="name"]            every column, also those with checkboxes
 *   th[data-pin="start|end"]          pinned: gets --nexa-pin-<index>
 *   th[data-reorder]                  can be dragged to another place
 *   [data-resize="name"]              the handle at the end of a header
 *
 * The scroller itself gets --nexa-view-width, and the heights of what stays in
 * view: --nexa-caption-height, --nexa-head-height and --nexa-foot-height.
 */

interface Rect {
  readonly left: number;
  readonly right: number;
  readonly width: number;
  readonly height: number;
}

interface HeaderElement extends EventSource {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  toggleAttribute(name: string, force?: boolean): boolean;
  removeAttribute(name: string): void;
  getBoundingClientRect(): Rect;
  closest(selector: string): unknown;
}

/** The parts of the scrolling HTMLElement used here. */
export interface DataTableElement extends EventSource {
  readonly scrollTop: number;
  readonly scrollLeft: number;
  readonly scrollWidth: number;
  readonly scrollHeight: number;
  readonly clientWidth: number;
  readonly clientHeight: number;
  readonly style: { setProperty(name: string, value: string): void };
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  toggleAttribute(name: string, force?: boolean): boolean;
  querySelectorAll(selector: string): ArrayLike<unknown>;
  setPointerCapture?(pointerId: number): void;
}

export interface AttachDataTableOptions {
  isRtl: () => boolean;
  /** `measured` holds the current width of every data column. */
  onResize: (id: string, width: number, measured: Record<string, number>) => void;
  /** Double click on the handle. */
  onResizeReset: (id: string) => void;
  onMove: (id: string, targetId: string, place: "before" | "after") => void;
  /** After scrolling and when the size changed. */
  onViewport?: (viewport: { scrollTop: number; height: number }) => void;
}

export interface AttachedDataTable {
  /** Call after every render: measures pinned columns again. */
  update: () => void;
  detach: () => void;
}

interface PointerLike {
  readonly pointerId: number;
  readonly pointerType: string;
  readonly button: number;
  readonly clientX: number;
  readonly target: unknown;
  preventDefault(): void;
}

/** What arrow keys add to a width, in px. */
export const DATA_TABLE_RESIZE_STEP = 16;
/** A press that moves less than this is a click. */
const DRAG_START = 6;

declare const ResizeObserver:
  (new (callback: () => void) => { observe(target: unknown): void; disconnect(): void }) | undefined;

export function attachDataTable(
  scroller: DataTableElement,
  options: AttachDataTableOptions,
): AttachedDataTable {
  const query = (selector: string) => Array.from(scroller.querySelectorAll(selector)) as HeaderElement[];
  const getHeads = () => query("th[data-column]");
  const closest = (target: unknown, selector: string) =>
    ((target as HeaderElement | null)?.closest?.(selector) ?? null) as HeaderElement | null;

  const measure = () => {
    const widths: Record<string, number> = {};
    for (const head of getHeads())
      if (!head.getAttribute("data-control"))
        widths[head.getAttribute("data-column")!] = Math.round(head.getBoundingClientRect().width);
    return widths;
  };

  /** Shadows next to pinned columns show that there is more behind them. */
  const markEdges = () => {
    const offset = Math.abs(scroller.scrollLeft); // negative in right-to-left
    scroller.toggleAttribute("data-scrolled-start", offset > 0);
    scroller.toggleAttribute("data-scrolled-end", offset < scroller.scrollWidth - scroller.clientWidth - 1);
  };
  const reportViewport = () =>
    options.onViewport?.({ scrollTop: scroller.scrollTop, height: scroller.clientHeight });

  const update = () => {
    // Details below a row are as wide as what you see, not as the whole table.
    scroller.style.setProperty("--nexa-view-width", `${scroller.clientWidth}px`);
    // What gets focus must not end up behind the header or the totals.
    const heightOf = (selector: string) => query(selector)[0]?.getBoundingClientRect().height ?? 0;
    scroller.style.setProperty("--nexa-caption-height", `${heightOf("caption")}px`);
    scroller.style.setProperty("--nexa-head-height", `${heightOf("thead")}px`);
    scroller.style.setProperty("--nexa-foot-height", `${heightOf("tfoot")}px`);
    const heads = getHeads();
    const widths = heads.map((head) => head.getBoundingClientRect().width);
    const place = (pin: "start" | "end", indexes: number[]) => {
      let offset = 0;
      for (const index of indexes) {
        if (heads[index]!.getAttribute("data-pin") !== pin) continue;
        scroller.style.setProperty(`--nexa-pin-${index}`, `${offset}px`);
        offset += widths[index]!;
      }
    };
    const indexes = heads.map((_, index) => index);
    place("start", indexes);
    place("end", [...indexes].reverse());
    for (const handle of query("[data-resize]")) {
      const index = heads.findIndex(
        (head) => head.getAttribute("data-column") === handle.getAttribute("data-resize"),
      );
      if (index !== -1) handle.setAttribute("aria-valuenow", String(Math.round(widths[index]!)));
    }
    markEdges();
    // What scrolls has to be reachable with the keyboard, but an extra Tab stop for nothing is annoying.
    const scrolls =
      scroller.scrollWidth > scroller.clientWidth || scroller.scrollHeight > scroller.clientHeight;
    if (scrolls) scroller.setAttribute("tabindex", "0");
    else scroller.removeAttribute("tabindex");
  };

  let resizing: {
    pointerId: number;
    id: string;
    x: number;
    width: number;
    measured: Record<string, number>;
  } | null = null;
  let dragging: {
    pointerId: number;
    head: HeaderElement;
    x: number;
    active: boolean;
    drop: { head: HeaderElement; place: "before" | "after" } | null;
  } | null = null;

  const clearDrop = () => dragging?.drop?.head.removeAttribute("data-drop");
  const stop = () => {
    clearDrop();
    dragging?.head.toggleAttribute("data-dragging", false);
    scroller.toggleAttribute("data-busy", false);
    dragging = null;
    resizing = null;
  };

  const onPointerDown = (event: PointerLike) => {
    if (event.button !== 0) return;
    const handle = closest(event.target, "[data-resize]");
    if (handle) {
      event.preventDefault(); // no text selection
      const id = handle.getAttribute("data-resize")!;
      const measured = measure();
      resizing = { pointerId: event.pointerId, id, x: event.clientX, width: measured[id] ?? 0, measured };
      scroller.toggleAttribute("data-busy", true);
      scroller.setPointerCapture?.(event.pointerId);
      return;
    }
    // A finger on a header scrolls the table. The column menu can move columns too.
    const head = event.pointerType === "touch" ? null : closest(event.target, "th[data-reorder]");
    if (!head || closest(event.target, "[data-no-drag]")) return;
    dragging = { pointerId: event.pointerId, head, x: event.clientX, active: false, drop: null };
  };

  const onPointerMove = (event: PointerLike) => {
    const rtl = options.isRtl();
    if (resizing?.pointerId === event.pointerId) {
      const moved = (event.clientX - resizing.x) * (rtl ? -1 : 1);
      options.onResize(resizing.id, resizing.width + moved, resizing.measured);
      return;
    }
    if (dragging?.pointerId !== event.pointerId) return;
    if (!dragging.active) {
      if (Math.abs(event.clientX - dragging.x) < DRAG_START) return;
      dragging.active = true;
      dragging.head.toggleAttribute("data-dragging", true);
      scroller.toggleAttribute("data-busy", true);
      scroller.setPointerCapture?.(event.pointerId);
    }
    clearDrop();
    dragging.drop = null;
    for (const head of query("th[data-reorder]")) {
      const rect = head.getBoundingClientRect();
      if (head === dragging.head || event.clientX < rect.left || event.clientX > rect.right) continue;
      const left = event.clientX < rect.left + rect.width / 2;
      const place = left !== rtl ? "before" : "after";
      dragging.drop = { head, place };
      head.setAttribute("data-drop", place);
      // Pinned columns lie over the others, and come first or last. The first hit that is pinned wins.
      if (head.getAttribute("data-pin")) break;
    }
  };

  const onPointerUp = (event: PointerLike) => {
    if (dragging?.pointerId === event.pointerId && dragging.active) {
      const { head, drop } = dragging;
      stop();
      // The browser still sends a click, which would sort.
      const swallow = (click: { stopPropagation(): void; preventDefault(): void }) => {
        click.stopPropagation();
        click.preventDefault();
      };
      scroller.addEventListener("click", swallow, true);
      setTimeout(() => scroller.removeEventListener("click", swallow, true));
      if (drop)
        options.onMove(head.getAttribute("data-column")!, drop.head.getAttribute("data-column")!, drop.place);
      return;
    }
    if (dragging?.pointerId === event.pointerId || resizing?.pointerId === event.pointerId) stop();
  };

  const onKeyDown = (event: { readonly key: string; readonly target: unknown; preventDefault(): void }) => {
    if (event.key === "Escape" && dragging?.active) {
      stop();
      return;
    }
    const id = closest(event.target, "[data-resize]")?.getAttribute("data-resize");
    if (!id) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault(); // don't scroll
    const measured = measure();
    const change = step * DATA_TABLE_RESIZE_STEP * (options.isRtl() ? -1 : 1);
    options.onResize(id, (measured[id] ?? DATA_TABLE_DEFAULT_MIN_WIDTH) + change, measured);
  };
  const onDoubleClick = (event: { readonly target: unknown }) => {
    const id = closest(event.target, "[data-resize]")?.getAttribute("data-resize");
    if (id) options.onResizeReset(id);
  };
  const onScroll = () => {
    markEdges();
    reportViewport();
  };

  const listeners = {
    pointerdown: onPointerDown,
    pointermove: onPointerMove,
    pointerup: onPointerUp,
    pointercancel: stop,
    keydown: onKeyDown,
    dblclick: onDoubleClick,
    scroll: onScroll,
  };
  for (const [type, listener] of Object.entries(listeners)) scroller.addEventListener(type, listener);

  // Not in jsdom, and not on the server.
  const observer =
    typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(() => {
          update();
          reportViewport();
        });
  observer?.observe(scroller);
  update();
  reportViewport();

  return {
    update,
    detach: () => {
      observer?.disconnect();
      for (const [type, listener] of Object.entries(listeners)) scroller.removeEventListener(type, listener);
    },
  };
}
