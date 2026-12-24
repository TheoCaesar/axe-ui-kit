import type { EventSource } from "../utils/events";
import { findChartPoint, getChartMove } from "./chart";
import { clamp } from "./scale";
import { parseColor, formatColor, rgbToHsv } from "../color-picker/color";
import type { ChartColorMenu } from "./chart";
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
  /** When the menu for colours opens. Default: never. */
  getColorMenu?(): ChartColorMenu;
  onMenu?(request: ChartMenuRequest): void;
}

export interface ChartMenuRequest {
  /** Id of the swatch of what was pressed. */
  swatch?: string;
  /** The point that was pressed, when it wasn't a mark. */
  index: number | null;
  /** On the screen. */
  x: number;
  y: number;
  /** From the keyboard, the first item gets focus. */
  focus: "first" | "none";
}

/** How long a finger stays down for the menu. */
const LONG_PRESS = 500;
/** A finger is never quite still. */
const LONG_PRESS_MOVE = 10;
/** A line is 2px wide. So we also look around the place that was pressed. */
const AROUND = [0, 4, 8].flatMap((far) =>
  far === 0 ? [[0, 0]] : [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => [x * far, y * far])),
) as [number, number][];

interface PageLike {
  elementFromPoint?(
    x: number,
    y: number,
  ): { closest(selector: string): { getAttribute(name: string): string | null } | null } | null;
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
  /** Was the last press a finger? */
  let touch = false;
  /** The menu is open because of this press, so the click that follows is not another one. */
  let held = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let start = { x: 0, y: 0 };
  /** Focus comes back when the menu closes. Then the keyboard goes on where it was, and the mouse sees no details. */
  let back: number | null | undefined;
  const mode = () => handlers.getColorMenu?.() ?? false;
  const findSwatch = (x: number, y: number): string | undefined => {
    const page = plot.ownerDocument as PageLike;
    for (const [dx, dy] of AROUND) {
      const mark = page.elementFromPoint?.(x + dx, y + dy)?.closest("[data-swatch]");
      if (mark && plot.contains(mark as never)) return mark.getAttribute("data-swatch") ?? undefined;
    }
    return undefined;
  };
  const openMenu = (index: number | null, pointer?: PointerLike) => {
    const scene = handlers.getScene();
    if (scene.swatches.length === 0) return;
    const box = plot.getBoundingClientRect();
    const point = index === null ? undefined : scene.points[index];
    back = pointer ? null : index;
    show(null, false);
    handlers.onMenu?.({
      swatch: pointer && findSwatch(pointer.clientX, pointer.clientY),
      index,
      x: pointer?.clientX ?? box.left + ((point?.x ?? scene.width / 2) / scene.width) * box.width,
      y: pointer?.clientY ?? box.top + ((point?.y ?? scene.height / 2) / scene.height) * box.height,
      focus: pointer ? "none" : "first",
    });
  };
  const letGo = () => clearTimeout(timer);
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
    [
      "pointermove",
      (event: PointerLike) => {
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > LONG_PRESS_MOVE) letGo();
        if (!held) show(find(event), false);
      },
    ],
    ["pointerup", letGo],
    ["pointercancel", letGo],
    [
      "contextmenu",
      (event: PointerLike & { readonly button: number; preventDefault(): void }) => {
        if (!mode()) return;
        event.preventDefault();
        letGo();
        if (held) return;
        held = touch;
        // From the keyboard there is no pointer: browsers report button 0 instead of 2.
        if (event.button === 2 || touch) openMenu(find(event), event);
        else openMenu(handlers.getActive());
      },
    ],
    [
      "pointerdown",
      (event: PointerLike) => {
        pressed = true;
        held = false;
        back = undefined;
        touch = event.pointerType === "touch";
        start = { x: event.clientX, y: event.clientY };
        letGo();
        if (touch && mode()) {
          timer = setTimeout(() => {
            held = true;
            openMenu(find(event), event);
          }, LONG_PRESS);
        }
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
        if (held) return;
        const index = find(event);
        if (index === null) return;
        handlers.onSelect(index);
        // A tap shows the details. For the menu, a finger stays down.
        if (mode() === true && !touch) openMenu(index, event);
      },
    ],
    [
      "focus",
      () => {
        if (!pressed && back !== undefined) {
          if (back !== null) show(back, true);
          return;
        }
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
        back = undefined;
        if (event.key === "Escape" && active !== null) {
          // Only the details close, not the dialog the chart is in.
          event.stopPropagation();
          show(null, false);
          return;
        }
        if ((event.key === "Enter" || event.key === " ") && active !== null) {
          event.preventDefault();
          handlers.onSelect(active);
          if (mode() === true) openMenu(active);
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
    letGo();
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

interface StyledElement {
  appendChild(child: unknown): unknown;
  readonly ownerDocument: {
    createElement(name: string): unknown;
    readonly defaultView: { getComputedStyle(element: never): { color: string } } | null;
  };
}
interface Canvas {
  width: number;
  height: number;
  getContext(
    kind: "2d",
    options: object,
  ): {
    fillStyle: string;
    fillRect(x: number, y: number, width: number, height: number): void;
    getImageData(x: number, y: number, width: number, height: number): { data: ArrayLike<number> };
  } | null;
}

/** What a CSS colour, such as a variable of the theme, looks like in this place: "#4f46e5". Null when nobody knows. */
export function readChartColor(place: StyledElement, color: string): string | null {
  const doc = place.ownerDocument;
  const probe = doc.createElement("span") as { style: { color: string }; remove(): void };
  probe.style.color = color;
  place.appendChild(probe);
  const text = probe.style.color ? (doc.defaultView?.getComputedStyle(probe as never).color ?? "") : "";
  probe.remove();
  const plain = parseColor(text);
  if (plain) return formatColor({ ...plain, a: 1 });
  if (!text) return null;
  // Other notations, such as oklch(). A canvas knows them all.
  const canvas = doc.createElement("canvas") as Canvas;
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) return null;
  pen.fillStyle = text;
  pen.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = Array.from(pen.getImageData(0, 0, 1, 1).data);
  return formatColor(rgbToHsv({ r, g, b, a: 1 }));
}
