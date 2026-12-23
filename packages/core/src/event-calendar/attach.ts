import type { ISODate } from "../calendar/dates";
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

/**
 * Dragging events with a mouse, pen or finger. It finds out which event is
 * dragged and above which day and time; the component does the rest.
 */

/** The day under the pointer, and how far down its hours: 0 to 1, or null for a day without hours. */
export interface EventCalendarSpot {
  day: ISODate;
  offset: number | null;
}

export interface AttachEventCalendarDragOptions {
  canDrag: (value: string) => boolean;
  /** Gets the place where the event was grabbed. */
  onStart: (value: string, spot: EventCalendarSpot) => void;
  onMove: (spot: EventCalendarSpot) => void;
  /** Let go (true), or cancelled with Escape (false). */
  onEnd: (drop: boolean) => void;
}

interface EventItem {
  source: DragElement;
  value: string;
  /** Between the hours, and not above them with the whole days. */
  timed: boolean;
}

export function attachEventCalendarDrag(
  root: DragRoot,
  doc: DragDocument,
  options: AttachEventCalendarDragOptions,
): () => void {
  const pick = (target: DragElement): EventItem | null => {
    const source = target.closest("[data-event]") as DragElement | null;
    const value = source?.getAttribute("data-event");
    if (!source || !value || !options.canDrag(value)) return null;
    const control = target.closest(DRAG_CONTROLS);
    if (control && control !== source && source.contains(control)) return null;
    return { source, value, timed: source.closest("[data-event-columns]") !== null };
  };

  /** The day under the pointer, or the nearest one. */
  const findSpot = ({ timed }: EventItem, { x, y }: DragPoint): EventCalendarSpot | null => {
    let found: EventCalendarSpot | null = null;
    let nearest = Infinity;
    for (const el of queryDrag(root, "[data-drop-day]")) {
      const rect = el.getBoundingClientRect();
      const distance =
        Math.max(rect.left - x, x - rect.right, 0) + Math.max(rect.top - y, y - rect.bottom, 0);
      if (distance >= nearest) continue;
      nearest = distance;
      const offset = timed && rect.height ? (y - rect.top) / rect.height : null;
      found = { day: el.getAttribute("data-drop-day")!, offset };
    }
    return found;
  };

  const scroll = ({ timed }: EventItem, { x, y }: DragPoint): boolean => {
    const box = queryDrag(root, "[data-event-scroll]")[0];
    if (!box) return scrollPage(doc, y);
    const rect = box.getBoundingClientRect();
    // The names of the days stay in view, on top of the hours.
    const top = queryDrag(box, "[data-event-heads]")[0]?.getBoundingClientRect().bottom ?? rect.top;
    const [oldTop, oldLeft] = [box.scrollTop, box.scrollLeft];
    box.scrollLeft += getEdgeScroll(x, rect.left, rect.right);
    if (timed) box.scrollTop += getEdgeScroll(y, top, rect.bottom);
    return box.scrollTop !== oldTop || box.scrollLeft !== oldLeft;
  };

  return attachDrag(root, doc, {
    pick,
    onStart: (item, point) => {
      const spot = findSpot(item, point);
      if (spot) options.onStart(item.value, spot);
    },
    onMove: (item, point) => {
      const spot = findSpot(item, point);
      if (spot) options.onMove(spot);
    },
    onEnd: options.onEnd,
    scroll,
    strip: ["data-event", "title"],
  });
}
