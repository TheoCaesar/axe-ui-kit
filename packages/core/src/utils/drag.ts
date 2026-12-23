import type { EventSource } from "./events";

/**
 * Dragging with a mouse, pen or finger: when it starts, the picture that
 * follows the pointer, scrolling near an edge, and how it ends. The component
 * decides what can be dragged and what a place means.
 *
 * It doesn't use the browser's own drag and drop, because that doesn't work
 * with a finger and can't be styled.
 */

export interface DragRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

export interface DragElement extends EventSource {
  getBoundingClientRect(): DragRect;
  querySelectorAll(selector: string): ArrayLike<unknown>;
  closest(selector: string): unknown;
  contains(other: unknown): boolean;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  toggleAttribute(name: string, on: boolean): void;
  cloneNode(deep: boolean): unknown;
  remove(): void;
  readonly style: { setProperty(name: string, value: string): void };
  scrollTop: number;
  scrollLeft: number;
}

/** The component (a real HTMLElement fits). */
export interface DragRoot extends EventSource {
  getBoundingClientRect(): DragRect;
  querySelectorAll(selector: string): ArrayLike<unknown>;
  toggleAttribute(name: string, on: boolean): void;
  scrollLeft: number;
}

export interface DragDocument extends EventSource {
  readonly documentElement: { readonly clientHeight: number };
  readonly defaultView: { scrollBy(x: number, y: number): void } | null;
}

/** Where the pointer is, and the middle of what it drags. */
export interface DragPoint {
  x: number;
  y: number;
  centerX: number;
  centerY: number;
}

export interface AttachDragOptions<Item extends { source: DragElement }> {
  /** What a press on this element would drag, or null. */
  pick: (target: DragElement) => Item | null;
  /** Gets the place where it was pressed. */
  onStart: (item: Item, point: DragPoint) => void;
  onMove: (item: Item, point: DragPoint) => void;
  /** Let go (true), or cancelled with Escape (false). */
  onEnd: (drop: boolean) => void;
  /** Scrolls what is under the pointer while it is near an edge. True when something moved. */
  scroll: (item: Item, point: DragPoint) => boolean;
  /** Attributes to leave out of the picture, so that nobody takes it for the real thing. */
  strip: readonly string[];
}

interface PointerLike {
  readonly pointerId: number;
  readonly pointerType: string;
  readonly button: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly target: unknown;
}

/** A press that moves less than this is a click. */
const DRAG_START = 6;
/** A finger has to rest this long, in ms: moving sooner scrolls the page. */
const TOUCH_DELAY = 250;
/** Closer than this to an edge, that side scrolls. */
const EDGE = 48;
const SCROLL_SPEED = 14;

/** Controls inside something that can be dragged keep their own work. */
export const DRAG_CONTROLS =
  "a, button, input, textarea, select, label, summary, [contenteditable], [data-no-drag]";

export const queryDrag = (
  from: { querySelectorAll(selector: string): ArrayLike<unknown> },
  selector: string,
) => Array.from(from.querySelectorAll(selector)) as DragElement[];

/** How fast to scroll near an edge: 0 in the middle, up to SCROLL_SPEED at the edge. */
export function getEdgeScroll(position: number, start: number, end: number): number {
  const edge = Math.min(EDGE, (end - start) / 4);
  if (position < start + edge) return -SCROLL_SPEED * Math.min(1, (start + edge - position) / edge);
  if (position > end - edge) return SCROLL_SPEED * Math.min(1, (position - end + edge) / edge);
  return 0;
}

/** Scrolls the page near the top or bottom of the window. */
export function scrollPage(doc: DragDocument, y: number): boolean {
  const speed = getEdgeScroll(y, 0, doc.documentElement.clientHeight);
  if (speed) doc.defaultView?.scrollBy(0, speed);
  return speed !== 0;
}

export function attachDrag<Item extends { source: DragElement }>(
  root: DragRoot,
  doc: DragDocument,
  options: AttachDragOptions<Item>,
): () => void {
  let press: {
    id: number;
    item: Item;
    x: number;
    y: number;
    timer?: ReturnType<typeof setTimeout>;
    touch: boolean;
    target: EventSource;
  } | null = null;
  let drag: {
    ghost: DragElement;
    /** From the corner of the ghost to the pointer. */
    grabX: number;
    grabY: number;
    width: number;
    height: number;
    /** Where `position: fixed` starts counting: not the window inside a transformed parent. */
    originX: number;
    originY: number;
  } | null = null;
  let point = { x: 0, y: 0 };
  let scrolling: ReturnType<typeof setInterval> | undefined;

  const locate = ({ x, y }: { x: number; y: number }, from: NonNullable<typeof drag>): DragPoint => ({
    x,
    y,
    centerX: x - from.grabX + from.width / 2,
    centerY: y - from.grabY + from.height / 2,
  });

  const update = () => {
    if (!press || !drag) return;
    const x = point.x - drag.grabX - drag.originX;
    const y = point.y - drag.grabY - drag.originY;
    drag.ghost.style.setProperty("translate", `${x}px ${y}px`);
    options.onMove(press.item, locate(point, drag));
  };

  const scroll = () => {
    if (press && drag && options.scroll(press.item, locate(point, drag))) update();
  };

  const start = () => {
    if (!press) return;
    const { source } = press.item;
    const rect = source.getBoundingClientRect();
    const ghost = source.cloneNode(true) as DragElement;
    // It is only a picture: nobody should find it.
    const names = ["id", ...options.strip];
    for (const el of [ghost, ...queryDrag(ghost, names.map((name) => `[${name}]`).join(", "))])
      for (const name of [...names, "tabindex"]) el.removeAttribute(name);
    ghost.setAttribute("aria-hidden", "true");
    ghost.toggleAttribute("inert", true);
    ghost.toggleAttribute("data-ghost", true);
    ghost.style.setProperty("width", `${rect.width}px`);
    ghost.style.setProperty("height", `${rect.height}px`);
    (root as unknown as { append(node: unknown): void }).append(ghost);
    // Measured straight: the CSS may tilt it a little.
    ghost.style.setProperty("rotate", "none");
    const origin = ghost.getBoundingClientRect();
    ghost.style.setProperty("rotate", "");
    drag = {
      ghost,
      grabX: press.x - rect.left,
      grabY: press.y - rect.top,
      width: rect.width,
      height: rect.height,
      originX: origin.left,
      originY: origin.top,
    };
    root.toggleAttribute("data-dragging", true);
    (root as { setPointerCapture?(id: number): void }).setPointerCapture?.(press.id);
    options.onStart(press.item, locate(press, drag));
    update();
    scrolling = setInterval(scroll, 16);
  };

  const stop = (drop: boolean) => {
    clearTimeout(press?.timer);
    clearInterval(scrolling);
    press?.target.removeEventListener("touchmove", onTouchMove);
    const dragged = drag;
    press = null;
    drag = null;
    if (!dragged) return;
    dragged.ghost.remove();
    root.toggleAttribute("data-dragging", false);
    // The browser still sends a click, which would open what was dragged.
    doc.addEventListener("click", swallow, true);
    setTimeout(() => doc.removeEventListener("click", swallow, true));
    options.onEnd(drop);
  };
  const swallow = (event: { stopPropagation(): void; preventDefault(): void }) => {
    event.stopPropagation();
    event.preventDefault();
  };
  // Once a finger drags, the page must stay where it is.
  const onTouchMove = (event: { readonly cancelable: boolean; preventDefault(): void }) => {
    if (drag && event.cancelable) event.preventDefault();
  };

  const onDown = (event: PointerLike) => {
    if (press || event.button !== 0) return;
    const target = event.target as DragElement;
    const item = options.pick(target);
    if (!item) return;
    const touch = event.pointerType === "touch";
    press = { id: event.pointerId, item, x: event.clientX, y: event.clientY, touch, target };
    point = { x: event.clientX, y: event.clientY };
    if (!touch) return;
    press.timer = setTimeout(start, TOUCH_DELAY);
    // On the element itself: it may move to another place in the page while it is dragged.
    target.addEventListener("touchmove", onTouchMove);
  };
  const onMove = (event: PointerLike) => {
    if (press?.id !== event.pointerId) return;
    point = { x: event.clientX, y: event.clientY };
    if (drag) {
      update();
      return;
    }
    if (Math.hypot(point.x - press.x, point.y - press.y) < DRAG_START) return;
    if (press.touch) stop(false);
    else start();
  };
  const onUp = (event: PointerLike) => {
    if (press?.id === event.pointerId) stop(true);
  };
  const onCancel = (event: PointerLike) => {
    if (press?.id === event.pointerId) stop(false);
  };
  const onKeyDown = (event: { readonly key: string; preventDefault(): void; stopPropagation(): void }) => {
    if (event.key !== "Escape" || !drag) return;
    // Only this drag, not the dialog around it.
    event.preventDefault();
    event.stopPropagation();
    stop(false);
  };
  // Resting a finger also asks for the browser's menu.
  const onContextMenu = (event: { preventDefault(): void }) => {
    if (press?.touch) event.preventDefault();
  };
  const onDragStart = (event: { preventDefault(): void }) => {
    if (press) event.preventDefault();
  };

  root.addEventListener("pointerdown", onDown);
  root.addEventListener("contextmenu", onContextMenu);
  root.addEventListener("dragstart", onDragStart);
  doc.addEventListener("pointermove", onMove);
  doc.addEventListener("pointerup", onUp);
  doc.addEventListener("pointercancel", onCancel);
  doc.addEventListener("keydown", onKeyDown, true);
  return () => {
    stop(false);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("contextmenu", onContextMenu);
    root.removeEventListener("dragstart", onDragStart);
    doc.removeEventListener("pointermove", onMove);
    doc.removeEventListener("pointerup", onUp);
    doc.removeEventListener("pointercancel", onCancel);
    doc.removeEventListener("keydown", onKeyDown, true);
  };
}
