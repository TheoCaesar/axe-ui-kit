import { getNumberAxis, getReferences, isNumber, text, type ChartAxisOptions } from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartColor,
  getChartLabels,
  getSeriesLegend,
  getSeriesSwatches,
  resolveChartSeries,
} from "./chart";
import { clamp, getChartFormatter, getNiceTicks, getTextWidth, getTickFormatter, linearScale } from "./scale";
import { circlePath, linePath, markerPath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPattern,
  ChartPoint,
  ChartScene,
} from "./types";

export interface ScatterPoint {
  x: number;
  y: number;
  /** For a BubbleChart: the area of the bubble. */
  size?: number;
  /** Name of the point, shown in the details. */
  label?: string;
  /** Points of the same group have the same colour. */
  group?: string;
  /** For one point that has to stand out. */
  color?: ChartColor;
}
/** The colour of a group. Groups that aren't in the list get the next chart colour. */
export interface ScatterGroupInput {
  key: string;
  label?: string;
  color?: ChartColor;
}

export interface ScatterChartOptions extends Omit<ChartAxisOptions, "xFormat"> {
  data: readonly ScatterPoint[];
  groups?: readonly ScatterGroupInput[];
  xFormat?: ChartNumberFormat;
  xMin?: number;
  xMax?: number;
  /** A straight line that fits the points of each group best. */
  trendLine?: boolean;
}
export interface BubbleChartOptions extends Omit<ScatterChartOptions, "trendLine"> {
  /** What the size stands for, such as "Employees". */
  sizeTitle?: string;
  sizeFormat?: ChartNumberFormat;
  /** Writes the name of a point in its bubble, where it fits. */
  showLabels?: boolean;
  /** Radius of the largest bubble, in px. */
  maxRadius?: number;
}

export const SCATTER_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  trendLine: false,
  grid: true,
} as const;
export const BUBBLE_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  showLabels: false,
  maxRadius: 32,
  grid: true,
} as const;

export const getScatterChart = (options: ScatterChartOptions, context: ChartContext): ChartScene =>
  drawPoints(options, context, false);
export const getBubbleChart = (options: BubbleChartOptions, context: ChartContext): ChartScene =>
  drawPoints(options, context, true);

/** The straight line with the least squares, or null when there is none. */
export function getTrend(
  points: readonly { x: number; y: number }[],
): { slope: number; start: number } | null {
  const n = points.length;
  if (n < 2) return null;
  const mx = points.reduce((sum, p) => sum + p.x, 0) / n;
  const my = points.reduce((sum, p) => sum + p.y, 0) / n;
  const spread = points.reduce((sum, p) => sum + (p.x - mx) ** 2, 0);
  if (spread === 0) return null;
  const slope = points.reduce((sum, p) => sum + (p.x - mx) * (p.y - my), 0) / spread;
  return { slope, start: my - slope * mx };
}

function drawPoints(
  options: ScatterChartOptions & BubbleChartOptions,
  context: ChartContext,
  bubbles: boolean,
): ChartScene {
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const { width, height } = context;
  const known = options.groups ?? [];
  const keys = new Set(known.map((one) => one.key));
  const found = [...new Set(options.data.map((one) => one.group ?? ""))].filter((key) => !keys.has(key));
  const groups = resolveChartSeries(
    [...known, ...found.map((key) => ({ key, label: key || labels.value }))],
    context,
    patterns,
  );
  const byKey = new Map(groups.map((one) => [one.key, one]));
  const legend = groups.length > 1 ? getSeriesLegend(groups, "dot") : [];
  const swatches = getSeriesSwatches(groups);
  const rows = options.data.flatMap((data, index) => {
    const group = byKey.get(data.group ?? "")!;
    return group.hidden || !isNumber(data.x) || !isNumber(data.y) ? [] : [{ data, index, group }];
  });
  if (rows.length === 0) return emptyScene(context, { legend, swatches, patterns });

  const writeY = getChartFormatter(options.format, context.locale);
  const writeX = getChartFormatter(options.xFormat, context.locale);
  const writeSize = getChartFormatter(options.sizeFormat, context.locale);
  // Sizes are measured against all points, so a bubble doesn't grow when another group is hidden.
  const largest = Math.max(...options.data.map((one) => one.size ?? 0), 0);
  const maxRadius = Math.min(
    options.maxRadius ?? BUBBLE_CHART_DEFAULTS.maxRadius,
    Math.min(width, height) / 7,
  );
  const radiusOf = (size: number | undefined) =>
    bubbles ? Math.max(4, Math.sqrt(Math.max(0, size ?? 0) / (largest || 1)) * maxRadius) : 5;

  const top = options.yTitle ? 28 : 10;
  const bottom = height - 22 - (options.xTitle ? 20 : 0);
  // Half a bubble of room at each side, in the numbers of the axes.
  const pad = (values: number[], length: number): number[] => {
    if (!bubbles) return values;
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const room = ((high - low || Math.abs(high) || 1) * maxRadius) / Math.max(1, length - 2 * maxRadius);
    return [low >= 0 && low - room < 0 ? 0 : low - room, high + room];
  };
  const axis = getNumberAxis(
    pad(
      rows.map((one) => one.data.y),
      bottom - top,
    ),
    bottom - top,
    { ...options, xFormat: undefined },
    context,
    "data",
  );
  const left = axis.width + 10;
  const right = width - 12;
  const xValues = pad(
    rows.map((one) => one.data.x),
    right - left,
  );
  const xTicks = getNiceTicks(
    Math.min(...xValues),
    Math.max(...xValues),
    clamp(Math.floor((right - left) / 80), 2, 10),
    {
      min: options.xMin,
      max: options.xMax,
    },
  );
  const xText = getTickFormatter(xTicks, options.xFormat, context.locale);
  const x = linearScale([xTicks.min, xTicks.max], [left, right]);
  const y = linearScale([axis.ticks.min, axis.ticks.max], [bottom, top]);

  const marks: ChartMark[] = [];
  for (const [i, value] of axis.ticks.values.entries()) {
    const at = Math.round(y(value)) + 0.5;
    if (options.grid !== false) marks.push({ type: "shape", part: "grid", d: linePath(left, at, right, at) });
    marks.push(text(left - 8, at, axis.tickTexts[i]!, "tick", "end"));
  }
  for (const value of xTicks.values) {
    const at = Math.round(x(value)) + 0.5;
    if (options.grid !== false) marks.push({ type: "shape", part: "grid", d: linePath(at, top, at, bottom) });
    const half = getTextWidth(xText(value)) / 2;
    marks.push(text(Math.min(at, width - half), bottom + 14, xText(value), "tick"));
  }
  marks.push({ type: "shape", part: "axis", d: linePath(left, bottom + 0.5, right, bottom + 0.5) });
  if (options.yTitle) marks.push(text(0, 9, options.yTitle, "axis-title", "start"));
  if (options.xTitle) marks.push(text((left + right) / 2, height - 8, options.xTitle, "axis-title"));

  // Large bubbles first, so small ones are never behind them.
  const placed = rows.map((one) => ({
    ...one,
    px: x(one.data.x),
    py: y(one.data.y),
    r: radiusOf(one.data.size),
    color: one.data.color === undefined ? one.group.color : getChartColor(one.data.color, 0, context.colors),
  }));
  const texts: ChartMark[] = [];
  for (const { data, group, color, px, py, r } of [...placed].sort((a, b) => b.r - a.r)) {
    marks.push({
      type: "shape",
      part: bubbles ? "bubble" : "dot",
      d: bubbles ? circlePath(px, py, r) : markerPath(group.marker, px, py, r),
      color,
      pattern: bubbles && color === group.color ? group.pattern : undefined,
      series: group.key,
    });
    if (bubbles && options.showLabels && data.label && getTextWidth(data.label, 11) <= 2 * r - 6)
      texts.push(text(px, py, data.label, "bubble-label", "middle", { series: group.key }));
  }
  if (options.trendLine) {
    for (const group of groups) {
      const own = rows.filter((one) => one.group === group).map((one) => one.data);
      const trend = getTrend(own);
      if (!trend) continue;
      const [from, to] = [Math.min(...own.map((p) => p.x)), Math.max(...own.map((p) => p.x))];
      const line = (value: number) => clamp(y(trend.start + trend.slope * value), top, bottom);
      marks.push({
        type: "shape",
        part: "trend",
        d: linePath(x(from), line(from), x(to), line(to)),
        color: group.color,
        series: group.key,
      });
    }
  }
  marks.push(
    ...getReferences(options as ChartAxisOptions, context, { left, right, top, bottom }, y, false),
    ...texts,
  );

  const points = [...placed]
    .sort((a, b) => a.px - b.px || a.py - b.py)
    .map(({ data, index, group, color, px, py, r }): ChartPoint => ({
      x: px + (bubbles ? r * 0.7 : 0),
      y: py,
      title: data.label ?? (groups.length > 1 ? group.label : ""),
      details: [
        ...(groups.length > 1 && data.label ? [{ label: group.label, value: "", color }] : []),
        { label: options.xTitle ?? "X", value: writeX(data.x) },
        { label: options.yTitle ?? "Y", value: writeY(data.y) },
        ...(bubbles && data.size !== undefined
          ? [{ label: options.sizeTitle ?? labels.value, value: writeSize(data.size) }]
          : []),
      ],
      hit: { type: "point", x: px, y: py, radius: Math.max(r, 14) },
      active: [{ type: "shape", part: "outline", d: circlePath(px, py, r + (bubbles ? 1 : 3)) }],
      data,
      index,
      ...(group.key && { series: group.key }),
    }));
  const many = groups.length > 1;
  return {
    width,
    height,
    marks,
    points,
    legend,
    swatches,
    patterns,
    table: {
      head: [
        labels.category,
        options.xTitle ?? "X",
        options.yTitle ?? "Y",
        ...(bubbles ? [options.sizeTitle ?? labels.value] : []),
      ],
      rows: rows.map(({ data, group, index }) => [
        [data.label, many ? group.label : ""].filter(Boolean).join(", ") || String(index + 1),
        writeX(data.x),
        writeY(data.y),
        ...(bubbles ? [data.size === undefined ? "–" : writeSize(data.size)] : []),
      ]),
    },
  };
}
