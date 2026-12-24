import type { EventSource } from "../utils/events";
import { findChartPoint, getChartMove } from "./chart";
import { clamp } from "./scale";
import type { ChartPoint, ChartScene } from "./types";

/** The drawing area (a real HTMLElement fits). */
export interface ChartPlotElement extends EventSource {
  readonly clientWidth: number;
  getBoundingClientRect(): { left: number; top: number; width: number; height: number };
  contains(other: never): boolean;
  matches?(selector: string): boolean;
  readonly ownerDocument: EventSource;
}

type Listener = Parameters<EventSource["addEventListener"]>[1];

interface PointerLike {
  readonly clientX: number;
  readonly clientY: number;
  readonly pointerType: string;
  readonly target: unknown;
}

export interface ChartHandlers {
  /** The newest scene. */
  getScene(): ChartScene;
  getActive(): number | null;
  /** `aloud`: say it to screen readers, because it wasn't the mouse. */
  onActive(index: number | null, aloud: boolean): void;
  onSelect(index: number): void;
}

const host = globalThis as unknown as {
  ResizeObserver?: new (callback: () => void) => { observe(element: unknown): void; disconnect(): void };
};

/** Tells how wide a chart may be, now and when that changes. Returns the cleanup. */
export function watchChartWidth(plot: ChartPlotElement, onWidth: (width: number) => void): () => void {
  // In a closed tab there is no width. Then the chart waits.
  const measure = () => {
    if (plot.clientWidth > 0) onWidth(plot.clientWidth);
  };
  measure();
  if (!host.ResizeObserver) return () => {};
  const observer = new host.ResizeObserver(measure);
  observer.observe(plot);
  return () => observer.disconnect();
}

/** Pointer, touch and keys. Returns the cleanup. */
export function attachChart(plot: ChartPlotElement, handlers: ChartHandlers): () => void {
  let pressed = false;
  const find = (event: PointerLike): number | null => {
    const scene = handlers.getScene();
    const box = plot.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    return findChartPoint(
      scene.points,
      ((event.clientX - box.left) / box.width) * scene.width,
      ((event.clientY - box.top) / box.height) * scene.height,
    );
  };
  const show = (index: number | null, aloud: boolean) => {
    if (index !== handlers.getActive()) handlers.onActive(index, aloud);
  };

  const listeners: [string, Listener][] = [
    ["pointermove", (event: PointerLike) => show(find(event), false)],
    [
      "pointerdown",
      (event: PointerLike) => {
        pressed = true;
        show(find(event), event.pointerType === "touch");
      },
    ],
    [
      "pointerleave",
      (event: PointerLike) => {
        // A finger that is lifted leaves too. Its details stay until you tap somewhere else.
        if (event.pointerType !== "touch") show(null, false);
      },
    ],
    [
      "click",
      (event: PointerLike) => {
        pressed = false;
        const index = find(event);
        if (index !== null) handlers.onSelect(index);
      },
    ],
    [
      "focus",
      () => {
        // A press focuses the chart too, and has already chosen a point.
        if (!pressed && handlers.getActive() === null && handlers.getScene().points.length > 0) show(0, true);
      },
    ],
    [
      "blur",
      () => {
        pressed = false;
        show(null, false);
      },
    ],
    [
      "keydown",
      (event: {
        key: string;
        altKey: boolean;
        ctrlKey: boolean;
        metaKey: boolean;
        preventDefault(): void;
        stopPropagation(): void;
      }) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const active = handlers.getActive();
        if (event.key === "Escape" && active !== null) {
          // Only the details close, not the dialog the chart is in.
          event.stopPropagation();
          show(null, false);
          return;
        }
        if ((event.key === "Enter" || event.key === " ") && active !== null) {
          event.preventDefault();
          handlers.onSelect(active);
          return;
        }
        const { points, columns } = handlers.getScene();
        const next = getChartMove(event.key, active, points.length, columns);
        if (next === null) return;
        event.preventDefault();
        show(next, true);
      },
    ],
  ];
  const onOutside = (event: PointerLike) => {
    if (!plot.contains(event.target as never)) show(null, false);
  };
  for (const [type, listener] of listeners) plot.addEventListener(type, listener);
  plot.ownerDocument.addEventListener("pointerdown", onOutside);
  return () => {
    for (const [type, listener] of listeners) plot.removeEventListener(type, listener);
    plot.ownerDocument.removeEventListener("pointerdown", onOutside);
  };
}

export interface ChartTooltipElement {
  readonly offsetWidth: number;
  readonly offsetHeight: number;
  readonly style: { left: string; top: string };
}

/** Puts the details next to the point: on the right when that fits, and never outside the chart. */
export function placeChartTooltip(
  tooltip: ChartTooltipElement,
  plot: Pick<ChartPlotElement, "getBoundingClientRect">,
  scene: Pick<ChartScene, "width" | "height">,
  point: Pick<ChartPoint, "x" | "y">,
): void {
  const box = plot.getBoundingClientRect();
  const x = (point.x / scene.width) * box.width;
  const y = (point.y / scene.height) * box.height;
  const { offsetWidth: width, offsetHeight: height } = tooltip;
  const gap = 14;
  let left = x + gap;
  let top = clamp(y - height / 2, 0, Math.max(0, box.height - height));
  if (left + width > box.width) left = x - gap - width;
  if (left < 0) {
    // No room on either side: above it, or below.
    left = clamp(x - width / 2, 0, Math.max(0, box.width - width));
    top = y - gap - height >= -height / 2 ? y - gap - height : y + gap;
  }
  tooltip.style.left = `${Math.round(left)}px`;
  tooltip.style.top = `${Math.round(top)}px`;
}
