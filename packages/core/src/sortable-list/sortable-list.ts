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
import { Keys } from "../utils/keys";
import { cx } from "../utils/cx";
import type { SurfaceOptions } from "../utils/surface";

/**
 * Headless SortableList: put things in another order by dragging, with the
 * keyboard, or with small arrows. For more lists next to each other there is
 * the Kanban board.
 *
 *   div.nexa-sortable
 *     ul|ol.nexa-sortable__list
 *       li.nexa-sortable__item[data-sortable-item]     data-dragging="pointer" | "keyboard"
 *         button.nexa-sortable__handle                 role="button", picks the row up
 *         span.nexa-sortable__number
 *         div.nexa-sortable__content
 *         span.nexa-sortable__moves > button × 2
 *         button.nexa-sortable__remove
 *     p.nexa-visually-hidden                           how it works
 *     div.nexa-visually-hidden[role=status]            what happened
 *
 * Keyboard, on the handle: Space or Enter picks up and drops, the arrow keys
 * move, Home and End go to the ends, Escape puts it back.
 */

export const SORTABLE_LAYOUTS = ["list", "grid"] as const;
export const SORTABLE_SIZES = ["sm", "md", "lg"] as const;
export const SORTABLE_HANDLES = ["start", "end", "none"] as const;
export type SortableLayout = (typeof SORTABLE_LAYOUTS)[number];
export type SortableSize = (typeof SORTABLE_SIZES)[number];
export type SortableHandle = (typeof SORTABLE_HANDLES)[number];

/** One thing in the list. Add any other fields you like. */
export interface SortableItem {
  /** Unique. */
  value: string;
  /** Shown, and used for screen readers. */
  label: string;
  description?: string;
  /** Stays where it is until others move around it. */
  disabled?: boolean;
}

export interface SortableListOptions extends SurfaceOptions {
  size?: SortableSize;
  /** "grid": next to each other, on as many lines as needed. */
  layout?: SortableLayout;
  /** Where the dots are. "none": drag the whole row. The keyboard then works on the row itself. */
  handle?: SortableHandle;
  /** Nothing can be moved. */
  disabled?: boolean;
}

export interface SortableMove {
  value: string;
  /** From 0. */
  from: number;
  to: number;
}

export interface SortableListLabels {
  instructions: string;
  handle: (label: string) => string;
  up: (label: string) => string;
  down: (label: string) => string;
  remove: (label: string) => string;
  empty: string;
  picked: (label: string, position: number, count: number) => string;
  moved: (label: string, position: number, count: number) => string;
  dropped: (label: string, position: number, count: number) => string;
  cancelled: (label: string, position: number) => string;
  removed: (label: string) => string;
}
export const SORTABLE_LIST_LABELS: SortableListLabels = {
  instructions:
    "Press the space bar to pick up, the arrow keys to move, the space bar again to drop, or Escape to cancel.",
  handle: (label) => `Move ${label}`,
  up: (label) => `Move ${label} up`,
  down: (label) => `Move ${label} down`,
  remove: (label) => `Remove ${label}`,
  empty: "Nothing here yet",
  picked: (label, position, count) => `Picked up ${label}, position ${position} of ${count}.`,
  moved: (label, position, count) => `${label}: position ${position} of ${count}.`,
  dropped: (label, position, count) => `Dropped ${label}, position ${position} of ${count}.`,
  cancelled: (label, position) => `Cancelled. ${label} is back at position ${position}.`,
  removed: (label) => `${label} removed.`,
};

export const SORTABLE_CLASS = "nexa-sortable";
/** Six dots. */
export const SORTABLE_HANDLE_ICON_PATH = "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01";
export const SORTABLE_UP_ICON_PATH = "m18 15-6-6-6 6";
export const SORTABLE_DOWN_ICON_PATH = "m6 9 6 6 6-6";
export const SORTABLE_REMOVE_ICON_PATH = "M18 6 6 18M6 6l12 12";

export function getSortableListClassName(options: SortableListOptions = {}): string {
  const { size = "md", layout = "list", handle = "start", disabled, bordered, variant = "filled" } = options;
  return cx(
    SORTABLE_CLASS,
    `${SORTABLE_CLASS}--${size}`,
    `${SORTABLE_CLASS}--${layout}`,
    `${SORTABLE_CLASS}--handle-${handle}`,
    `${SORTABLE_CLASS}--${variant}`,
    bordered && `${SORTABLE_CLASS}--bordered`,
    disabled && `${SORTABLE_CLASS}--disabled`,
  );
}

/** The same list with one thing in another place. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return next;
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}

/** What is picked up, and where it is now. */
export interface SortableDrag extends SortableMove {
  keyboard: boolean;
}

/** The order on screen while something is picked up. */
export function getSortableDraft<T extends SortableItem>(
  items: readonly T[],
  drag: SortableDrag | null,
): readonly T[] {
  if (!drag) return items;
  const from = items.findIndex((item) => item.value === drag.value);
  return from === -1 || from === drag.to ? items : moveItem(items, from, drag.to);
}

/** Where a key takes the thing that is picked up. Null for other keys. */
export function getSortableKeyTarget(
  key: string,
  index: number,
  count: number,
  {
    layout = "list",
    columns = 1,
    rtl = false,
  }: { layout?: SortableLayout; columns?: number; rtl?: boolean } = {},
): number | null {
  const clamp = (to: number) => Math.max(0, Math.min(count - 1, to));
  if (key === Keys.Home) return 0;
  if (key === Keys.End) return count - 1;
  if (layout === "list") {
    if (key === Keys.ArrowUp) return clamp(index - 1);
    return key === Keys.ArrowDown ? clamp(index + 1) : null;
  }
  if (key === Keys.ArrowUp) return index - columns < 0 ? index : index - columns;
  if (key === Keys.ArrowDown) return index + columns >= count ? index : index + columns;
  if (key === Keys.ArrowLeft) return clamp(index + (rtl ? 1 : -1));
  return key === Keys.ArrowRight ? clamp(index + (rtl ? -1 : 1)) : null;
}

/** How many there are on the first line of a grid. */
export function countSortableColumns(root: DragRoot): number {
  const tops = queryDrag(root, "[data-sortable-item]").map((el) => el.getBoundingClientRect().top);
  return Math.max(1, tops.filter((top) => Math.abs(top - tops[0]!) < 4).length);
}

export interface AttachSortableOptions {
  getOptions: () => SortableListOptions;
  canDrag: (value: string) => boolean;
  onStart: (value: string) => void;
  onMove: (to: number) => void;
  /** Let go (true), or cancelled with Escape (false). */
  onEnd: (drop: boolean) => void;
}

/** Dragging with a mouse, pen or finger. Returns the cleanup. */
export function attachSortable(
  root: DragRoot,
  doc: DragDocument,
  options: AttachSortableOptions,
): () => void {
  interface Item {
    source: DragElement;
    value: string;
  }
  const pick = (target: DragElement): Item | null => {
    const source = target.closest("[data-sortable-item]") as DragElement | null;
    const value = source?.getAttribute("data-sortable-item");
    if (!source || !value || !options.canDrag(value)) return null;
    const handle = target.closest("[data-sortable-handle]");
    if ((options.getOptions().handle ?? "start") === "none") {
      const control = target.closest(DRAG_CONTROLS);
      if (control && control !== source && source.contains(control)) return null;
    } else if (!handle) return null;
    return { source, value };
  };
  const findTarget = ({ value }: Item, point: DragPoint): number => {
    const items = queryDrag(root, "[data-sortable-item]");
    const others = items.filter((el) => el.getAttribute("data-sortable-item") !== value);
    if (options.getOptions().layout !== "grid")
      return others.filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top + rect.height / 2 < point.centerY;
      }).length;
    // In a grid the place whose middle is nearest.
    let [index, nearest] = [0, Infinity];
    items.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const distance = Math.hypot(
        rect.left + rect.width / 2 - point.centerX,
        rect.top + rect.height / 2 - point.centerY,
      );
      if (distance < nearest) [index, nearest] = [i, distance];
    });
    return index;
  };
  const scroll = (_: Item, point: DragPoint): boolean => {
    const list = queryDrag(root, "[data-sortable-list]")[0];
    if (!list) return false;
    const rect = list.getBoundingClientRect();
    const speed = getEdgeScroll(point.y, rect.top, rect.bottom);
    const before = list.scrollTop;
    if (speed) list.scrollTop += speed;
    return list.scrollTop !== before || scrollPage(doc, point.y);
  };
  return attachDrag(root, doc, {
    pick,
    onStart: ({ value }) => options.onStart(value),
    onMove: (item, point) => options.onMove(findTarget(item, point)),
    onEnd: options.onEnd,
    scroll,
    strip: ["data-sortable-item", "data-sortable-handle"],
  });
}
