import {
  clamp,
  fitText,
  formatXValue,
  getNiceTicks,
  getTextWidth,
  getTickFormatter,
  getTimeTickFormatter,
  getTimeTicks,
  linearScale,
  parseChartDate,
  px,
  type ChartTicks,
} from "./scale";
import { linePath } from "./shapes";
import type {
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartReferenceInput,
  ChartText,
  ChartXFormat,
} from "./types";

/** The two axes that most charts share, the lines behind them, and the place that is left for the data. */

export const CHART_X_SCALES = ["category", "time", "number"] as const;
/**
 * "category": every row gets the same room. "time": dates, with as much room
 * between them as there is time. "number": the same for numbers.
 */
export type ChartXScale = (typeof CHART_X_SCALES)[number];

export interface ChartAxisOptions {
  /** How numbers are written, in the axis, the details and the labels. */
  format?: ChartNumberFormat;
  /** How the values along the x axis are written. */
  xFormat?: ChartXFormat;
  /** Name of the axis with the numbers. */
  yTitle?: string;
  xTitle?: string;
  /** Where the axis starts and ends. Default: round numbers around your data. */
  yMin?: number;
  yMax?: number;
  grid?: boolean;
  /** Lines across the chart, such as a target or an average. */
  references?: readonly ChartReferenceInput[];
}

export interface PlotArea {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const TICK_SIZE = 12;
/** Room for a line of text below or above the plot. */
const LINE = 22;
/** Between two rows of names. */
const ROW = 15;

export const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** The number in a field, or null when there is none: then a line has a gap. */
export function readNumber(row: object, key: string): number | null {
  const value = (row as Record<string, unknown>)[key];
  return isNumber(value) ? value : null;
}

export function readX(row: object, key: string): string | number {
  const value = (row as Record<string, unknown>)[key];
  return typeof value === "number" ? value : value == null ? "" : String(value);
}

export const text = (
  x: number,
  y: number,
  value: string,
  part: string,
  anchor: ChartText["anchor"] = "middle",
  more: Partial<ChartText> = {},
): ChartText => ({ type: "text", x: px(x), y: px(y), text: value, part, anchor, ...more });

export interface NumberAxis {
  ticks: ChartTicks;
  tickTexts: string[];
  /** How wide the longest number is. */
  width: number;
}

export function getNumberAxis(
  values: readonly number[],
  length: number,
  options: ChartAxisOptions,
  context: ChartContext,
  from: "zero" | "data" = "zero",
): NumberAxis {
  const all = [...values, ...(options.references ?? []).map((one) => one.value)].filter(isNumber);
  let low = Math.min(...all);
  let high = Math.max(...all);
  if (all.length === 0) [low, high] = [0, 1];
  // A bar has to start at zero, or its length would lie. A line only when zero is near.
  if (from === "zero" || (low > 0 && low < high * 0.4)) low = Math.min(0, low);
  if (from === "zero" || (high < 0 && high > low * 0.4)) high = Math.max(0, high);
  const ticks = getNiceTicks(low, high, clamp(Math.floor(length / 48), 2, 8), {
    min: options.yMin,
    max: options.yMax,
  });
  const write = getTickFormatter(ticks, options.format, context.locale);
  const tickTexts = ticks.values.map(write);
  return { ticks, tickTexts, width: Math.max(0, ...tickTexts.map((one) => getTextWidth(one, TICK_SIZE))) };
}

/** Which labels fit next to each other: every one, every second one, and so on. */
export function getLabelStep(texts: readonly string[], room: number): number {
  const widest = Math.max(0, ...texts.map((one) => getTextWidth(one, TICK_SIZE)));
  return Math.max(1, Math.ceil((widest + 12) / Math.max(1, room)));
}

export interface UprightFrame {
  area: PlotArea;
  y: (value: number) => number;
  /** Place of the x value of a row. */
  x: (index: number) => number;
  /** Room that belongs to a row, for a "category" axis. */
  band: number;
  /** What an x value is called in the details and the table. */
  names: string[];
  /** Behind the data. */
  back: ChartMark[];
  /** In front of it. */
  front: ChartMark[];
}

/** Numbers on the left, categories or dates below. */
export function getUprightFrame(
  xs: readonly (string | number)[],
  values: readonly number[],
  options: ChartAxisOptions & { xScale?: ChartXScale },
  context: ChartContext,
  settings: { from?: "zero" | "data"; edge?: "band" | "point"; percent?: boolean } = {},
): UprightFrame {
  const { width, height } = context;
  const top = options.yTitle ? LINE + 6 : 10;
  let bottom = height - LINE - (options.xTitle ? LINE - 2 : 0);
  const getAxis = () =>
    getNumberAxis(
      values,
      bottom - top,
      settings.percent ? { ...options, format: PERCENT, references: [] } : options,
      context,
      settings.from,
    );
  let axis = getAxis();
  const scale = options.xScale ?? "category";
  const isTime = scale === "time";
  const names = xs.map((one) => formatXValue(one, options.xFormat, context.locale, isTime));
  // Names of bars that just don't fit next to each other go on two rows, so none is left out.
  const stagger =
    scale === "category" &&
    settings.edge !== "point" &&
    getLabelStep(names, (width - axis.width - 12) / Math.max(1, names.length)) === 2;
  if (stagger) {
    bottom -= ROW;
    axis = getAxis();
  }
  const left = axis.width + 10;
  const back: ChartMark[] = [];
  const front: ChartMark[] = [];

  let x: (index: number) => number;
  let band = 0;
  let labels: { x: number; text: string; row?: number }[];
  let right = width - 12;
  if (scale === "category") {
    // Points of a line start at the axis. Bars need half a step before the first and after the last one.
    const points = settings.edge === "point" && xs.length > 1;
    if (!points) right = width - 2;
    band = (right - left) / Math.max(1, points ? xs.length - 1 : xs.length);
    x = (index) => left + band * (points ? index : index + 0.5);
    const step = getLabelStep(names, band);
    labels = names.flatMap((name, i) =>
      stagger
        ? [{ x: x(i), text: fitText(name, Math.max(band * 2 - 6, 40), TICK_SIZE), row: i % 2 }]
        : i % step === 0
          ? [{ x: x(i), text: fitText(name, Math.max(band * step - 6, 40), TICK_SIZE) }]
          : [],
    );
  } else {
    const numbers = xs.map((one) => (isTime ? parseChartDate(one) : Number(one)));
    const [first, last] = [Math.min(...numbers), Math.max(...numbers)];
    const count = clamp(Math.floor((right - left) / 80), 2, 10);
    if (isTime) {
      const place = linearScale([first, last], [left, right]);
      x = (index) => place(numbers[index]!);
      const ticks = getTimeTicks(first, last, count);
      const write = getTimeTickFormatter(ticks.unit, options.xFormat, context.locale);
      labels = ticks.values.map((time) => ({ x: place(time), text: write(time) }));
    } else {
      const ticks = getNiceTicks(first, last, count, { min: first, max: last });
      const place = linearScale([first, last], [left, right]);
      x = (index) => place(numbers[index]!);
      const write =
        typeof options.xFormat === "function"
          ? options.xFormat
          : getTickFormatter(ticks, undefined, context.locale);
      labels = ticks.values.map((value) => ({ x: place(value), text: write(value) }));
    }
  }

  const area = { left, right, top, bottom };
  const { ticks, tickTexts } = axis;
  const y = linearScale([ticks.min, ticks.max], [bottom, top]);
  for (const [i, value] of ticks.values.entries()) {
    const at = y(value);
    const isBase = value === 0 || (i === 0 && ticks.min > 0);
    if (options.grid !== false || isBase) {
      back.push({
        type: "shape",
        part: isBase ? "axis" : "grid",
        d: linePath(left, Math.round(at) + 0.5, right, Math.round(at) + 0.5),
      });
    }
    back.push(text(left - 8, at, tickTexts[i]!, "tick", "end"));
  }
  for (const label of labels) {
    // The first and last label may be wider than the room next to them.
    const half = getTextWidth(label.text, TICK_SIZE) / 2;
    const at = clamp(label.x, Math.min(half, width / 2), width - half);
    back.push(text(at, bottom + 14 + (label.row ?? 0) * ROW, label.text, "tick"));
  }
  if (options.yTitle) back.push(text(0, 9, options.yTitle, "axis-title", "start"));
  if (options.xTitle) back.push(text((left + right) / 2, height - 8, options.xTitle, "axis-title"));
  if (!settings.percent) front.push(...getReferences(options, context, area, y, false));
  return { area, x, y, band, names, back, front };
}

export const PERCENT: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 1 };

/** The lines for `references`, with their name and number at the end. */
export function getReferences(
  options: ChartAxisOptions,
  context: ChartContext,
  area: PlotArea,
  place: (value: number) => number,
  upright: boolean,
): ChartMark[] {
  const write = (value: number) => {
    const { format } = options;
    if (typeof format === "function") return format(value);
    return new Intl.NumberFormat(context.locale, format ?? { maximumFractionDigits: 2 }).format(value);
  };
  return (options.references ?? []).flatMap((one): ChartMark[] => {
    const at = place(one.value);
    const name = [one.label, write(one.value)].filter(Boolean).join(" ");
    if (upright) {
      if (at < area.left - 1 || at > area.right + 1) return [];
      const end = at + getTextWidth(name) + 6 > area.right;
      return [
        { type: "shape", part: "reference", d: linePath(at, area.top, at, area.bottom) },
        text(at + (end ? -5 : 5), area.top + 7, name, "reference-label", end ? "end" : "start"),
      ];
    }
    if (at < area.top - 1 || at > area.bottom + 1) return [];
    return [
      { type: "shape", part: "reference", d: linePath(area.left, at, area.right, at) },
      text(area.right, at < area.top + 14 ? at + 9 : at - 8, name, "reference-label", "end"),
    ];
  });
}
