import {
  DRAG_CONTROLS,
  attachDrag,
  getEdgeScroll,
  queryDrag,
  scrollPage,
  type DragDocument,
  type DragElement,
  type DragPoint,
  type DragRoot,
} from "../utils/drag";
import type { KanbanKind, KanbanPosition } from "./kanban";

/**
 * Dragging on a Kanban board with a mouse, pen or finger. It finds out what is
 * dragged and where it is; the component decides what that means and draws it.
 */

/** The board (a real HTMLElement fits). */
export type KanbanBoard = DragRoot;
export type KanbanDocument = DragDocument;

export interface AttachKanbanOptions {
  canDrag: (kind: KanbanKind, value: string) => boolean;
  onStart: (kind: KanbanKind, value: string) => void;
  onMove: (to: KanbanPosition) => void;
  /** Let go (true), or cancelled with Escape (false). */
  onEnd: (drop: boolean) => void;
  isRtl: () => boolean;
}

interface KanbanItem {
  source: DragElement;
  kind: KanbanKind;
  value: string;
}

export function attachKanban(
  board: KanbanBoard,
  doc: KanbanDocument,
  options: AttachKanbanOptions,
): () => void {
  const pick = (target: DragElement): KanbanItem | null => {
    const grip = target.closest("[data-kanban-grip]");
    const card = target.closest("[data-kanban-card]") as DragElement | null;
    const control = target.closest(DRAG_CONTROLS);
    let kind: KanbanKind;
    let source: DragElement | null;
    if (card) {
      if (control && control !== card && card.contains(control)) return null;
      [kind, source] = ["card", card];
    } else if (grip || (!control && target.closest("[data-kanban-header]"))) {
      [kind, source] = ["column", target.closest("[data-kanban-column]") as DragElement | null];
    } else return null;
    const value = source?.getAttribute(`data-kanban-${kind}`);
    return source && value && options.canDrag(kind, value) ? { source, kind, value } : null;
  };

  const findTarget = ({ kind, value }: KanbanItem, point: DragPoint): KanbanPosition | null => {
    const columns = queryDrag(board, "[data-kanban-column]");
    const id = (el: DragElement) => el.getAttribute(`data-kanban-${kind}`);
    if (kind === "column") {
      const others = columns.filter((el) => id(el) !== value);
      const index = others.filter((el) => {
        const rect = el.getBoundingClientRect();
        const middle = rect.left + rect.width / 2;
        return options.isRtl() ? middle > point.centerX : middle < point.centerX;
      }).length;
      return { column: value, index };
    }
    // The column under the pointer, or the nearest one.
    let column: DragElement | undefined;
    let nearest = Infinity;
    for (const el of columns) {
      const rect = el.getBoundingClientRect();
      const distance = Math.max(rect.left - point.x, point.x - rect.right, 0);
      if (distance < nearest) [column, nearest] = [el, distance];
    }
    if (!column) return null;
    const index = queryDrag(column, "[data-kanban-card]").filter((el) => {
      if (id(el) === value) return false;
      const rect = el.getBoundingClientRect();
      return rect.top + rect.height / 2 < point.centerY;
    }).length;
    return { column: column.getAttribute("data-kanban-column")!, index };
  };

  const scroll = ({ kind }: KanbanItem, point: DragPoint): boolean => {
    const box = board.getBoundingClientRect();
    const side = getEdgeScroll(point.x, box.left, box.right);
    if (side) board.scrollLeft += side;
    let moved = side !== 0;
    if (kind !== "card") return moved;
    for (const list of queryDrag(board, "[data-kanban-list]")) {
      const rect = list.getBoundingClientRect();
      if (point.x < rect.left || point.x > rect.right) continue;
      const speed = getEdgeScroll(point.y, rect.top, rect.bottom);
      const before = list.scrollTop;
      if (speed) list.scrollTop += speed;
      moved ||= list.scrollTop !== before;
    }
    return moved || scrollPage(doc, point.y);
  };

  return attachDrag(board, doc, {
    pick,
    onStart: ({ kind, value }) => options.onStart(kind, value),
    onMove: (item, point) => {
      const to = findTarget(item, point);
      if (to) options.onMove(to);
    },
    onEnd: options.onEnd,
    scroll,
    strip: ["data-kanban-card", "data-kanban-column", "data-kanban-list"],
  });
}
