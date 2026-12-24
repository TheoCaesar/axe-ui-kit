import { isNumber, text } from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartColor,
  isNamedColor,
  getChartItemColor,
  getChartLabels,
  getPickedColor,
} from "./chart";
import { clamp, fitText, getChartFormatter, getTextWidth, formatXValue } from "./scale";
import { boxPath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPoint,
  ChartScene,
  ChartXFormat,
} from "./types";

export interface HeatmapCell {
  /** Column. */
  x: string;
  /** Row. */
  y: string;
  value: number | null;
}

export const HEATMAP_SCALES = ["sequential", "diverging"] as const;
/** "sequential": from little to much, in one colour. "diverging": below and above `middle`, in two colours. */
export type HeatmapScale = (typeof HEATMAP_SCALES)[number];

export interface HeatmapOptions {
  data: readonly HeatmapCell[];
  scale?: HeatmapScale;
  color?: ChartColor;
  /** Values that get the lightest and the strongest colour. Default: the lowest and highest in your data. */
  min?: number;
  max?: number;
  /** Where the two colours of "diverging" meet. */
  middle?: number;
  /** Writes the value in each cell, where it fits. */
  showValues?: boolean;
  format?: ChartNumberFormat;
  xFormat?: ChartXFormat;
  xTitle?: string;
  yTitle?: string;
}

export const HEATMAP_DEFAULTS = {
  ...CHART_DEFAULTS,
  scale: "sequential",
  color: "primary",
  middle: 0,
  showValues: false,
} as const;

const FAINT = 8;
const mix = (color: string, part: number, base: string) =>
  `color-mix(in oklab, ${color} ${Math.round(FAINT + part * (100 - FAINT))}%, ${base})`;
/** What "nothing" looks like. It stands out from the page a little, so you see where a cell is. */
const BASE = "var(--nexa-color-surface-muted)";

export function getHeatmap(options: HeatmapOptions, context: ChartContext): ChartScene {
  const labels = getChartLabels(context.labels);
  const values = options.data.map((one) => one.value).filter(isNumber);
  if (values.length === 0) return emptyScene(context);
  const write = getChartFormatter(options.format, context.locale);
  const columns = [...new Set(options.data.map((one) => one.x))];
  const rows = [...new Set(options.data.map((one) => one.y))];
  const names = columns.map((one) => formatXValue(one, options.xFormat, context.locale, false));
  const { width, height } = context;

  const diverging = options.scale === "diverging";
  const middle = options.middle ?? HEATMAP_DEFAULTS.middle;
  let min = options.min ?? Math.min(...values);
  let max = options.max ?? Math.max(...values);
  if (diverging) {
    // The same distance from the middle has the same strength on both sides.
    const reach = Math.max(Math.abs(max - middle), Math.abs(min - middle)) || 1;
    [min, max] = [middle - reach, middle + reach];
  }
  const color = getPickedColor(context, "value", getChartItemColor(context, options.color, 0));
  // With several colours, a cell lies between the two next to its value.
  // The lowest may be as pale as you like, so your own colours stay as they are.
  const stepColor = (one: ChartColor) =>
    typeof one === "string" && !isNamedColor(one) ? one : getChartColor(one, 0);
  const steps =
    !options.color && (diverging || !context.pickedColors?.value) && (context.colors?.length ?? 0) > 1
      ? context.colors!
      : undefined;
  const sides = ["low", "high"].map((key, i) =>
    getPickedColor(
      context,
      key,
      steps ? getChartColor(steps[i], i) : `var(--nexa-color-chart-${i === 0 ? "negative" : "positive"})`,
    ),
  );
  const swatches = diverging
    ? [
        { id: "low", key: "low", label: labels.low, color: sides[0]! },
        { id: "high", key: "high", label: labels.high, color: sides[1]! },
      ]
    : [{ id: "value", key: "value", label: labels.value, color }];
  const swatchOf = (value: number | null) =>
    !diverging || value === null ? undefined : value < middle ? "low" : "high";
  const colorOf = (value: number): string => {
    if (!diverging) {
      const part = max > min ? clamp((value - min) / (max - min), 0, 1) : 1;
      if (!steps) return mix(color, part, BASE);
      const at = Math.min(Math.floor(part * (steps.length - 1)), steps.length - 2);
      const share = Math.round((part * (steps.length - 1) - at) * 100);
      return `color-mix(in oklab, ${stepColor(steps[at + 1]!)} ${share}%, ${stepColor(steps[at]!)})`;
    }
    const part = clamp((value - middle) / (max - middle), -1, 1);
    return mix(sides[part < 0 ? 0 : 1]!, Math.abs(part), BASE);
  };

  const left = Math.min(Math.max(...rows.map((one) => getTextWidth(one))) + 12, width * 0.34);
  const top = options.yTitle ? 24 : 0;
  const bottom = height - 22 - (options.xTitle ? 20 : 0);
  const w = (width - left) / columns.length;
  const h = (bottom - top) / rows.length;
  const gap = Math.min(w, h) > 12 ? 2 : 1;
  const step = Math.max(1, Math.ceil((Math.max(...names.map((one) => getTextWidth(one))) + 8) / w));
  const byPlace = new Map(options.data.map((one, index) => [`${one.x}\n${one.y}`, { one, index }]));

  const marks: ChartMark[] = [];
  const points: ChartPoint[] = [];
  for (const [i, name] of names.entries()) {
    if (i % step === 0)
      marks.push(text(left + w * (i + 0.5), bottom + 14, fitText(name, Math.max(w * step - 4, 24)), "tick"));
  }
  const every = Math.max(1, Math.ceil(14 / h));
  for (const [j, name] of rows.entries()) {
    if (j % every === 0)
      marks.push(text(left - 10, top + h * (j + 0.5), fitText(name, left - 12), "category", "end"));
  }
  if (options.yTitle) marks.push(text(0, 9, options.yTitle, "axis-title", "start"));
  if (options.xTitle) marks.push(text((left + width) / 2, height - 8, options.xTitle, "axis-title"));

  for (const [j, row] of rows.entries()) {
    for (const [i, column] of columns.entries()) {
      const cell = byPlace.get(`${column}\n${row}`);
      const value = cell && isNumber(cell.one.value) ? cell.one.value : null;
      const [x, y] = [left + w * i, top + h * j];
      const d = boxPath(x + gap / 2, y + gap / 2, w - gap, h - gap, Math.min(4, w / 5));
      const fill = value === null ? undefined : colorOf(value);
      marks.push({
        type: "shape",
        part: value === null ? "cell-empty" : "cell",
        d,
        color: fill,
        swatch: swatchOf(value),
      });
      const label = value === null ? labels.noData : write(value);
      if (options.showValues && value !== null && getTextWidth(label, 11) <= w - gap - 4 && h - gap >= 14)
        marks.push(text(x + w / 2, y + h / 2, label, "inside", "middle", { color: fill }));
      points.push({
        x: x + w / 2,
        y: y + h / 2,
        title: `${row}, ${names[i]!}`,
        details: [{ label: "", value: label, color: fill }],
        hit: { type: "rect", x, y, width: w, height: h },
        active: [{ type: "shape", part: "outline", d }],
        data: cell?.one ?? { x: column, y: row, value: null },
        index: cell?.index ?? -1,
        swatch: swatchOf(value),
      });
    }
  }
  return {
    width,
    height,
    marks,
    points,
    legend: [],
    swatches,
    patterns: [],
    columns: columns.length,
    scale: {
      colors: (diverging
        ? [min, (min + middle) / 2, middle, (middle + max) / 2, max]
        : (steps ?? [0, 1]).map((_, i, all) => min + ((max - min) * i) / (all.length - 1))
      ).map(colorOf),
      low: write(min),
      high: write(max),
    },
    table: {
      head: [options.yTitle ?? labels.category, ...names],
      rows: rows.map((row, j) => [
        row,
        ...columns.map((_, i) => {
          const cell = points[j * columns.length + i]!;
          return cell.index < 0 || !isNumber((cell.data as HeatmapCell).value) ? "–" : cell.details[0]!.value;
        }),
      ]),
    },
  };
}
