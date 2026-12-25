import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { readStorage, writeStorage } from "../utils/storage";

/**
 * Headless Splitter: panels next to or below each other, with a line between
 * them that you can move.
 * https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
 *
 *   div.nexa-splitter
 *     div.nexa-splitter__panels
 *       div.nexa-splitter__panel         flex-grow is its size in percent
 *       div.nexa-splitter__separator     role="separator", tabindex="0", aria-valuenow
 *         span.nexa-splitter__grip
 *       div.nexa-splitter__panel
 *
 * Keyboard, on the line: the arrow keys move it, Home and End as far as it
 * goes, Enter closes the panel before it or opens it again. A double click
 * puts everything back.
 */

export const SPLITTER_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const SPLITTER_HANDLES = ["line", "grip", "gap"] as const;
export const SPLITTER_BREAKPOINTS = ["never", "sm", "md", "lg"] as const;
export type SplitterOrientation = (typeof SPLITTER_ORIENTATIONS)[number];
export type SplitterHandle = (typeof SPLITTER_HANDLES)[number];
export type SplitterBreakpoint = (typeof SPLITTER_BREAKPOINTS)[number];

export interface SplitterOptions {
  /** "horizontal": next to each other. "vertical": below each other. */
  orientation?: SplitterOrientation;
  /** What is between the panels: a thin line, a line with a grip, or an open space. */
  handle?: SplitterHandle;
  /** Narrower than this, the panels go below each other and can't be resized. */
  stackBelow?: SplitterBreakpoint;
  /** A thin line around it. */
  bordered?: boolean;
  /** The sizes are fixed. */
  disabled?: boolean;
}

/** A number is a percentage. A text can be pixels: "200px". */
export type SplitterLength = number | string;

export interface SplitterPanelOptions {
  /** In percent. What is left is divided over the panels without one. */
  defaultSize?: number;
  /** The smallest size: percent, or pixels such as "200px". Default: 10. */
  min?: SplitterLength;
  max?: SplitterLength;
  /** Can be closed: by dragging it small, or with Enter. */
  collapsible?: boolean;
  /** Size while it is closed. Default: 0. */
  collapsedSize?: SplitterLength;
}

export interface SplitterLabels {
  /** Name of the line after a panel. */
  resize: (panel: string) => string;
}
export const SPLITTER_LABELS: SplitterLabels = { resize: (panel) => `Resize ${panel}`.trim() };

export const SPLITTER_CLASS = "nexa-splitter";
export const SPLITTER_DEFAULT_MIN = 10;

export function getSplitterClassName(options: SplitterOptions = {}): string {
  const { orientation = "horizontal", handle = "line", stackBelow = "never", bordered, disabled } = options;
  return cx(
    SPLITTER_CLASS,
    `${SPLITTER_CLASS}--${orientation}`,
    `${SPLITTER_CLASS}--${handle}`,
    stackBelow !== "never" && `${SPLITTER_CLASS}--stack-${stackBelow}`,
    bordered && `${SPLITTER_CLASS}--bordered`,
    disabled && `${SPLITTER_CLASS}--disabled`,
  );
}

const round = (value: number) => Math.round(value * 1000) / 1000;

/** Pixels to percent of the whole. */
export function toSplitterPercent(
  length: SplitterLength | undefined,
  total: number,
  fallback: number,
): number {
  if (length === undefined) return fallback;
  const value = Number.parseFloat(String(length));
  if (!Number.isFinite(value)) return fallback;
  return String(length).trim().endsWith("px") ? (total > 0 ? (value / total) * 100 : 0) : value;
}

/** Sizes that are together 100. */
export function getInitialSplitterSizes(panels: readonly SplitterPanelOptions[]): number[] {
  const given = panels.reduce((sum, panel) => sum + (panel.defaultSize ?? 0), 0);
  const open = panels.filter((panel) => panel.defaultSize === undefined).length;
  const each = open ? Math.max(0, 100 - given) / open : 0;
  const sizes = panels.map((panel) => panel.defaultSize ?? each);
  const total = sizes.reduce((sum, size) => sum + size, 0) || 1;
  return sizes.map((size) => round((size / total) * 100));
}

export interface SplitterLimit {
  min: number;
  max: number;
  /** Null for a panel that can't be closed. */
  collapsed: number | null;
}
export function getSplitterLimits(panels: readonly SplitterPanelOptions[], total: number): SplitterLimit[] {
  return panels.map((panel) => ({
    min: toSplitterPercent(panel.min, total, SPLITTER_DEFAULT_MIN),
    max: toSplitterPercent(panel.max, total, 100),
    collapsed: panel.collapsible ? toSplitterPercent(panel.collapsedSize, total, 0) : null,
  }));
}

export const isSplitterCollapsed = (size: number, limit: SplitterLimit | undefined): boolean =>
  !!limit && limit.collapsed !== null && size <= limit.collapsed + 0.01 && size < limit.min;

/** The nearest size this panel may have. Below half of the smallest size it closes. */
const settle = (size: number, limit: SplitterLimit) => {
  if (size >= limit.min) return Math.min(size, limit.max);
  return limit.collapsed !== null && size < (limit.min + limit.collapsed) / 2 ? limit.collapsed : limit.min;
};

/**
 * Moves the line after panel `index` by `delta` percent. The panels at the side
 * it goes to give room one after the other; the one on the other side grows.
 */
export function moveSplitter(
  sizes: readonly number[],
  limits: readonly SplitterLimit[],
  index: number,
  delta: number,
): number[] {
  if (!delta || index < 0 || index >= sizes.length - 1) return [...sizes];
  const grows = delta > 0 ? index : index + 1;
  const limit = limits[grows]!;
  // A closed panel opens to its smallest size at once, or stays closed.
  const wanted = settle(sizes[grows]! + Math.abs(delta), limit) - sizes[grows]!;
  if (wanted <= 0) return [...sizes];
  const next = [...sizes];
  let left = wanted;
  const step = delta > 0 ? 1 : -1;
  for (let i = grows + step; i >= 0 && i < sizes.length && left > 0; i += step) {
    next[i] = Math.min(sizes[i]!, settle(sizes[i]! - left, limits[i]!));
    left -= sizes[i]! - next[i]!;
  }
  // Closing a panel gives more than was asked for (left is then below 0), and a small one gives less.
  const size = sizes[grows]! + wanted - left;
  if (size > limit.max + 0.001 && limits.some((one, i) => i !== grows && one.collapsed !== null))
    return moveSplitter(
      sizes,
      limits.map((one, i) => (i === grows ? one : { ...one, collapsed: null })),
      index,
      delta,
    );
  // Not enough room to open.
  if (size < limit.min - 0.001 && isSplitterCollapsed(sizes[grows]!, limit)) return [...sizes];
  next[grows] = size;
  return next.map(round);
}

/** Enter: closes the panel before the line, or the one after it when only that can close. And opens it again. */
export function toggleSplitterPanel(
  sizes: readonly number[],
  limits: readonly SplitterLimit[],
  index: number,
  restore: readonly number[],
): number[] {
  const panel =
    limits[index]?.collapsed != null ? index : limits[index + 1]?.collapsed != null ? index + 1 : -1;
  if (panel === -1) return [...sizes];
  const limit = limits[panel]!;
  const direction = panel === index ? 1 : -1;
  if (isSplitterCollapsed(sizes[panel]!, limit)) {
    const back = Math.max(limit.min, restore[panel] ?? limit.min);
    return moveSplitter(sizes, limits, index, (back - sizes[panel]!) * direction);
  }
  return moveSplitter(sizes, limits, index, (limit.collapsed! - sizes[panel]!) * direction);
}

/** How far a key moves the line, in percent. "toggle" for Enter, null for other keys. */
export function getSplitterKeyMove(
  event: { readonly key: string; readonly shiftKey?: boolean },
  { orientation = "horizontal", rtl = false }: { orientation?: SplitterOrientation; rtl?: boolean } = {},
): number | "toggle" | null {
  if (event.key === Keys.Enter) return "toggle";
  if (event.key === Keys.Home) return -100;
  if (event.key === Keys.End) return 100;
  const step = event.shiftKey ? 1 : 5;
  if (orientation === "vertical") {
    if (event.key === Keys.ArrowUp) return -step;
    return event.key === Keys.ArrowDown ? step : null;
  }
  if (event.key === Keys.ArrowLeft) return rtl ? step : -step;
  if (event.key === Keys.ArrowRight) return rtl ? -step : step;
  return null;
}

/** Home and End go to the smallest and largest size, without closing a panel. */
export function moveSplitterByKey(
  sizes: readonly number[],
  limits: readonly SplitterLimit[],
  index: number,
  move: number,
): number[] {
  const before = isSplitterCollapsed(sizes[index]!, limits[index]);
  const after = isSplitterCollapsed(sizes[index + 1]!, limits[index + 1]);
  // Small steps would never get over the point where it opens or closes.
  if (before && move > 0) return moveSplitter(sizes, limits, index, Math.max(move, limits[index]!.min));
  if (after && move < 0) return moveSplitter(sizes, limits, index, Math.min(move, -limits[index + 1]!.min));
  const closed = limits.map((limit) => ({ ...limit, collapsed: null }));
  return moveSplitter(
    sizes,
    closed.map((limit, i) =>
      isSplitterCollapsed(sizes[i]!, limits[i]) ? { ...limit, min: sizes[i]!, max: sizes[i]! } : limit,
    ),
    index,
    move,
  );
}

/** For the line after panel `index`. */
export function getSplitterSeparatorAttributes(
  index: number,
  size: number,
  { orientation = "horizontal", disabled = false }: SplitterOptions,
  panel: SplitterPanelOptions = {},
) {
  const percent = (length: SplitterLength | undefined, fallback: number) =>
    typeof length === "number" ? length : fallback;
  return {
    role: "separator" as const,
    // The line itself stands up when the panels are next to each other.
    "aria-orientation": orientation === "horizontal" ? ("vertical" as const) : ("horizontal" as const),
    "aria-valuenow": Math.round(size),
    "aria-valuemin": panel.collapsible
      ? Math.round(percent(panel.collapsedSize, 0))
      : Math.min(
          Math.round(size),
          percent(panel.min, typeof panel.min === "string" ? 0 : SPLITTER_DEFAULT_MIN),
        ),
    "aria-valuemax": percent(panel.max, 100),
    "aria-disabled": disabled ? ("true" as const) : undefined,
    tabIndex: disabled ? -1 : 0,
    "data-splitter-separator": String(index),
  };
}

/** Sizes that this browser remembers, or null when they don't fit these panels. */
export function readSplitterSizes(key: string | undefined, count: number): number[] | null {
  try {
    const sizes = JSON.parse(readStorage(key) ?? "null") as unknown;
    return Array.isArray(sizes) &&
      sizes.length === count &&
      sizes.every((size) => typeof size === "number" && size >= 0) &&
      Math.abs(sizes.reduce((a: number, b: number) => a + b, 0) - 100) < 1
      ? (sizes as number[])
      : null;
  } catch {
    return null;
  }
}
export const writeSplitterSizes = (key: string | undefined, sizes: readonly number[]): void =>
  writeStorage(key, JSON.stringify(sizes));

interface SplitterElement extends EventSource {
  getBoundingClientRect(): { readonly width: number; readonly height: number };
  querySelectorAll(selector: string): ArrayLike<unknown>;
  toggleAttribute(name: string, on: boolean): void;
}
interface PointerLike {
  readonly button: number;
  readonly pointerId: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly target: unknown;
  preventDefault(): void;
}
interface SeparatorElement {
  closest(selector: string): SeparatorElement | null;
  getAttribute(name: string): string | null;
  setPointerCapture?(id: number): void;
  toggleAttribute(name: string, on: boolean): void;
  focus(options?: { preventScroll?: boolean }): void;
}

export interface AttachSplitterOptions {
  getOptions: () => SplitterOptions;
  getPanels: () => readonly SplitterPanelOptions[];
  getSizes: () => readonly number[];
  setSizes: (sizes: number[]) => void;
  isRtl: () => boolean;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

/** The room for the panels, in px: without the lines between them. */
export function measureSplitter(
  root: SplitterElement,
  orientation: SplitterOrientation = "horizontal",
): number {
  const side = orientation === "horizontal" ? "width" : "height";
  const lines = Array.from(root.querySelectorAll(":scope > [data-splitter-separator]")) as SplitterElement[];
  return lines.reduce(
    (room, line) => room - line.getBoundingClientRect()[side],
    root.getBoundingClientRect()[side],
  );
}

/** Dragging the lines, on `.nexa-splitter__panels`. Returns the cleanup. */
export function attachSplitter(root: SplitterElement, options: AttachSplitterOptions): () => void {
  let drag: {
    pointer: number;
    index: number;
    start: number;
    total: number;
    sizes: readonly number[];
    limits: SplitterLimit[];
    separator: SeparatorElement;
  } | null = null;
  const isSide = () => (options.getOptions().orientation ?? "horizontal") === "horizontal";
  const at = (event: PointerLike) => (isSide() ? event.clientX : event.clientY);
  const stop = () => {
    if (!drag) return;
    drag.separator.toggleAttribute("data-active", false);
    root.toggleAttribute("data-resizing", false);
    drag = null;
    options.onResizeEnd?.();
  };
  const onDown = (event: PointerLike) => {
    const separator = (event.target as SeparatorElement).closest("[data-splitter-separator]");
    // A splitter inside this one has its own lines.
    const own =
      separator &&
      Array.from(root.querySelectorAll(":scope > [data-splitter-separator]")).includes(separator);
    if (!separator || !own || event.button !== 0 || options.getOptions().disabled) return;
    // No text gets selected.
    event.preventDefault();
    separator.focus({ preventScroll: true });
    separator.setPointerCapture?.(event.pointerId);
    separator.toggleAttribute("data-active", true);
    root.toggleAttribute("data-resizing", true);
    const total = measureSplitter(root, options.getOptions().orientation);
    drag = {
      pointer: event.pointerId,
      index: Number(separator.getAttribute("data-splitter-separator")),
      start: at(event),
      total,
      sizes: options.getSizes(),
      limits: getSplitterLimits(options.getPanels(), total),
      separator,
    };
    options.onResizeStart?.();
  };
  const onMove = (event: PointerLike) => {
    if (drag?.pointer !== event.pointerId || drag.total <= 0) return;
    const moved = ((at(event) - drag.start) / drag.total) * 100;
    const delta = isSide() && options.isRtl() ? -moved : moved;
    const next = moveSplitter(drag.sizes, drag.limits, drag.index, delta);
    if (next.some((size, i) => size !== options.getSizes()[i])) options.setSizes(next);
  };
  const onUp = (event: PointerLike) => {
    if (drag?.pointer === event.pointerId) stop();
  };
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  return () => {
    stop();
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
  };
}
