import type { EventSource } from "../utils/events";
import type { KanbanKind, KanbanPosition } from "./kanban";

/**
 * Dragging on a Kanban board with a mouse, pen or finger. It finds out what is
 * dragged and where it is; the component decides what that means and draws it.
 *
 * It doesn't use the browser's own drag and drop, because that doesn't work
 * with a finger and can't be styled.
 */

interface Rect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

interface KanbanElement extends EventSource {
  getBoundingClientRect(): Rect;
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

/** The board (a real HTMLElement fits). */
export interface KanbanBoard extends EventSource {
  getBoundingClientRect(): Rect;
  querySelectorAll(selector: string): ArrayLike<unknown>;
  toggleAttribute(name: string, on: boolean): void;
  scrollLeft: number;
}

export interface KanbanDocument extends EventSource {
  readonly documentElement: { readonly clientHeight: number };
  readonly defaultView: { scrollBy(x: number, y: number): void } | null;
}

export interface AttachKanbanOptions {
  canDrag: (kind: KanbanKind, value: string) => boolean;
  onStart: (kind: KanbanKind, value: string) => void;
  onMove: (to: KanbanPosition) => void;
  /** Let go (true), or cancelled with Escape (false). */
  onEnd: (drop: boolean) => void;
  isRtl: () => boolean;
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

/** Controls in a card keep their own work. */
const CONTROLS = "a, button, input, textarea, select, label, summary, [contenteditable], [data-no-drag]";

/** How fast to scroll near an edge: 0 in the middle, up to SCROLL_SPEED at the edge. */
export function getEdgeScroll(position: number, start: number, end: number): number {
  const edge = Math.min(EDGE, (end - start) / 4);
  if (position < start + edge) return -SCROLL_SPEED * Math.min(1, (start + edge - position) / edge);
  if (position > end - edge) return SCROLL_SPEED * Math.min(1, (position - end + edge) / edge);
  return 0;
}

export function attachKanban(
  board: KanbanBoard,
  doc: KanbanDocument,
  options: AttachKanbanOptions,
): () => void {
  let press: {
    id: number;
    kind: KanbanKind;
    value: string;
    source: KanbanElement;
    x: number;
    y: number;
    timer?: ReturnType<typeof setTimeout>;
    touch: boolean;
    target: EventSource;
  } | null = null;
  let drag: {
    ghost: KanbanElement;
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

  const query = (from: { querySelectorAll(s: string): ArrayLike<unknown> }, selector: string) =>
    Array.from(from.querySelectorAll(selector)) as KanbanElement[];

  const place = () => {
    if (!drag) return;
    const x = point.x - drag.grabX - drag.originX;
    const y = point.y - drag.grabY - drag.originY;
    drag.ghost.style.setProperty("translate", `${x}px ${y}px`);
  };

  const findTarget = (): KanbanPosition | null => {
    if (!press || !drag) return null;
    const { kind, value } = press;
    const centerX = point.x - drag.grabX + drag.width / 2;
    const centerY = point.y - drag.grabY + drag.height / 2;
    const columns = query(board, "[data-kanban-column]");
    const id = (el: KanbanElement) => el.getAttribute(`data-kanban-${kind}`);
    if (kind === "column") {
      const others = columns.filter((el) => id(el) !== value);
      const index = others.filter((el) => {
        const rect = el.getBoundingClientRect();
        const middle = rect.left + rect.width / 2;
        return options.isRtl() ? middle > centerX : middle < centerX;
      }).length;
      return { column: value, index };
    }
    // The column under the pointer, or the nearest one.
    let column: KanbanElement | undefined;
    let nearest = Infinity;
    for (const el of columns) {
      const rect = el.getBoundingClientRect();
      const distance = Math.max(rect.left - point.x, point.x - rect.right, 0);
      if (distance < nearest) [column, nearest] = [el, distance];
    }
    if (!column) return null;
    const index = query(column, "[data-kanban-card]").filter((el) => {
      if (id(el) === value) return false;
      const rect = el.getBoundingClientRect();
      return rect.top + rect.height / 2 < centerY;
    }).length;
    return { column: column.getAttribute("data-kanban-column")!, index };
  };

  const update = () => {
    place();
    const to = findTarget();
    if (to) options.onMove(to);
  };

  /** Scrolls what is under the pointer while it is near an edge. */
  const scroll = () => {
    if (!press) return;
    const box = board.getBoundingClientRect();
    const side = getEdgeScroll(point.x, box.left, box.right);
    if (side) board.scrollLeft += side;
    let moved = side !== 0;
    if (press.kind === "card") {
      for (const list of query(board, "[data-kanban-list]")) {
        const rect = list.getBoundingClientRect();
        if (point.x < rect.left || point.x > rect.right) continue;
        const speed = getEdgeScroll(point.y, rect.top, rect.bottom);
        const before = list.scrollTop;
        if (speed) list.scrollTop += speed;
        moved ||= list.scrollTop !== before;
      }
      if (!moved) {
        const speed = getEdgeScroll(point.y, 0, doc.documentElement.clientHeight);
        if (speed) doc.defaultView?.scrollBy(0, speed);
        moved = speed !== 0;
      }
    }
    if (moved) update();
  };

  const start = () => {
    if (!press) return;
    const { source, kind, value } = press;
    const rect = source.getBoundingClientRect();
    const ghost = source.cloneNode(true) as KanbanElement;
    // It is only a picture: nobody should find it, and neither should findTarget.
    for (const el of [ghost, ...query(ghost, "[id], [data-kanban-card], [data-kanban-list]")])
      for (const name of ["id", "data-kanban-card", "data-kanban-column", "data-kanban-list", "tabindex"])
        el.removeAttribute(name);
    ghost.setAttribute("aria-hidden", "true");
    ghost.toggleAttribute("inert", true);
    ghost.toggleAttribute("data-ghost", true);
    ghost.style.setProperty("width", `${rect.width}px`);
    ghost.style.setProperty("height", `${rect.height}px`);
    (board as unknown as { append(node: unknown): void }).append(ghost);
    // Measured straight: the CSS tilts it a little.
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
    board.toggleAttribute("data-dragging", true);
    (board as { setPointerCapture?(id: number): void }).setPointerCapture?.(press.id);
    options.onStart(kind, value);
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
    board.toggleAttribute("data-dragging", false);
    // The browser still sends a click, which would open the card.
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
    const target = event.target as KanbanElement;
    const grip = target.closest("[data-kanban-grip]") as KanbanElement | null;
    const card = target.closest("[data-kanban-card]") as KanbanElement | null;
    const control = target.closest(CONTROLS) as KanbanElement | null;
    let kind: KanbanKind;
    let source: KanbanElement | null;
    if (card) {
      if (control && control !== card && card.contains(control)) return;
      [kind, source] = ["card", card];
    } else if (grip || (!control && target.closest("[data-kanban-header]"))) {
      [kind, source] = ["column", target.closest("[data-kanban-column]") as KanbanElement | null];
    } else return;
    const value = source?.getAttribute(`data-kanban-${kind}`);
    if (!source || !value || !options.canDrag(kind, value)) return;
    const touch = event.pointerType === "touch";
    press = {
      id: event.pointerId,
      kind,
      value,
      source,
      x: event.clientX,
      y: event.clientY,
      touch,
      target,
    };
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

  board.addEventListener("pointerdown", onDown);
  board.addEventListener("contextmenu", onContextMenu);
  board.addEventListener("dragstart", onDragStart);
  doc.addEventListener("pointermove", onMove);
  doc.addEventListener("pointerup", onUp);
  doc.addEventListener("pointercancel", onCancel);
  doc.addEventListener("keydown", onKeyDown, true);
  return () => {
    stop(false);
    board.removeEventListener("pointerdown", onDown);
    board.removeEventListener("contextmenu", onContextMenu);
    board.removeEventListener("dragstart", onDragStart);
    doc.removeEventListener("pointermove", onMove);
    doc.removeEventListener("pointerup", onUp);
    doc.removeEventListener("pointercancel", onCancel);
    doc.removeEventListener("keydown", onKeyDown, true);
  };
}
