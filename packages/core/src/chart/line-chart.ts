import {
  getUprightFrame,
  readNumber,
  readX,
  text,
  PERCENT,
  type ChartAxisOptions,
  type ChartXScale,
} from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getSeriesLegend,
  getSeriesSwatches,
  getChartLabels,
  resolveChartSeries,
} from "./chart";
import { clamp, getChartFormatter } from "./scale";
import { areaPath, circlePath, curvePath, linePath, markerPath, type ChartCurve, type XY } from "./shapes";
import type {
  ChartContext,
  ChartMark,
  ChartPattern,
  ChartPoint,
  ChartScene,
  ChartSeriesInput,
} from "./types";

export const CHART_STACKS = ["none", "stacked", "percent"] as const;
/** "stacked" puts the values on top of each other. "percent" shows them as parts of 100%. */
export type ChartStack = (typeof CHART_STACKS)[number];

export interface LineChartOptions extends ChartAxisOptions {
  /** One object per place on the x axis: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  data: readonly object[];
  /** The field with the x value. Dates are texts such as "2026-12-24". */
  x: string;
  /** Which fields to draw. */
  series: readonly ChartSeriesInput[];
  xScale?: ChartXScale;
  /** How the line goes from value to value. */
  curve?: ChartCurve;
  /** A dot at every value. */
  dots?: boolean;
  /** Draws on where a value is missing. By default there is a gap. */
  connectGaps?: boolean;
  /** Writes the last value next to the end of each line. */
  endLabels?: boolean;
}
export interface AreaChartOptions extends Omit<LineChartOptions, "endLabels"> {
  stack?: ChartStack;
}

export const LINE_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  xScale: "category",
  curve: "linear",
  dots: false,
  connectGaps: false,
  endLabels: false,
  grid: true,
} as const;
export const AREA_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  xScale: "category",
  curve: "linear",
  dots: false,
  connectGaps: false,
  stack: "none",
  grid: true,
} as const;

/** The totals of each row, above and below zero, for charts that stack. */
export function stackValues(
  rows: readonly (number | null)[][],
  percent: boolean,
): { from: number; to: number }[][] {
  return rows.map((row) => {
    const total = row.reduce<number>((sum, value) => sum + Math.abs(value ?? 0), 0);
    let up = 0;
    let down = 0;
    return row.map((value) => {
      const size = percent ? (total ? (value ?? 0) / total : 0) : (value ?? 0);
      const from = size < 0 ? down : up;
      if (size < 0) down += size;
      else up += size;
      return { from, to: from + size };
    });
  });
}

export const getLineChart = (options: LineChartOptions, context: ChartContext): ChartScene =>
  drawLines(options, context, false);
export const getAreaChart = (options: AreaChartOptions, context: ChartContext): ChartScene =>
  drawLines(options, context, true);

function drawLines(
  options: LineChartOptions & Pick<AreaChartOptions, "stack">,
  context: ChartContext,
  filled: boolean,
): ChartScene {
  const { data, curve = "linear" } = options;
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const series = resolveChartSeries(options.series, context, patterns);
  const visible = series.filter((one) => !one.hidden);
  const legend = getSeriesLegend(series, filled ? "box" : "line");
  const swatches = getSeriesSwatches(series);
  const write = getChartFormatter(options.format, context.locale);
  const stack = filled ? (options.stack ?? "none") : "none";
  const percent = stack === "percent";
  const share = getChartFormatter(PERCENT, context.locale);

  const xs = data.map((row) => readX(row, options.x));
  const cells = data.map((row) => visible.map((one) => readNumber(row, one.key)));
  if (!cells.some((row) => row.some((value) => value !== null))) {
    return emptyScene(context, { legend, swatches, patterns });
  }
  const spans =
    stack === "none"
      ? cells.map((row) => row.map((value) => ({ from: 0, to: value ?? 0 })))
      : stackValues(cells, percent);
  const values = cells.flatMap((row, i) =>
    row.flatMap((value, k) => (value === null && stack === "none" ? [] : [spans[i]![k]!.to])),
  );
  const lastOf = (k: number) => cells.reduce((last, row, i) => (row[k] === null ? last : i), -1);
  // Room on the right for the numbers at the end of the lines.
  const ends = options.endLabels
    ? visible.map((_, k) => (lastOf(k) < 0 ? "" : write(cells[lastOf(k)]![k]!)))
    : [];
  const endRoom = Math.max(0, ...ends.map((one) => (one ? one.length * 7.2 + 8 : 0)));
  const frame = getUprightFrame(
    xs,
    values,
    options,
    { ...context, width: context.width - endRoom },
    { from: filled ? "zero" : "data", edge: "point", percent },
  );
  const { area, x, y, names } = frame;
  const base = clamp(y(0), area.top, area.bottom);

  const fills: ChartMark[] = [];
  const lines: ChartMark[] = [];
  const dots: ChartMark[] = [];
  for (const [k, one] of visible.entries()) {
    // Where a value is missing, the line stops and starts again.
    const parts: { top: XY; bottom: XY; row: number }[][] = [[]];
    for (const i of data.keys()) {
      if (cells[i]![k] === null && stack === "none") {
        if (!options.connectGaps && parts.at(-1)!.length > 0) parts.push([]);
        continue;
      }
      const span = spans[i]![k]!;
      parts.at(-1)!.push({
        top: { x: x(i), y: y(span.to) },
        bottom: { x: x(i), y: stack === "none" ? base : y(span.from) },
        row: i,
      });
    }
    for (const part of parts) {
      if (part.length === 0) continue;
      const tops = part.map((p) => p.top);
      const shared = { type: "shape", color: one.color, series: one.key } as const;
      if (filled && part.length > 1) {
        fills.push({
          ...shared,
          part: stack === "none" ? "area" : "area-stacked",
          d: areaPath(
            tops,
            part.map((p) => p.bottom),
            curve,
          ),
          pattern: one.pattern,
        });
      }
      if (part.length > 1) lines.push({ ...shared, part: "line", d: curvePath(tops, curve), dash: one.dash });
      // One value between two gaps has no line, so it always gets a dot.
      if (options.dots || part.length === 1) {
        const drawn = part.map(({ top, row }) => ({
          d: markerPath(one.marker, top.x, top.y, 4),
          color: one.lookOf(cells[row]![k] ?? 0, data[row]!, row).color,
        }));
        // One shape for all dots, unless they have colours of their own.
        const groups = one.varies ? drawn : [{ d: drawn.map((dot) => dot.d).join(""), color: one.color }];
        dots.push(...groups.map((dot) => ({ ...shared, part: "dot", ...dot })));
      }
    }
  }
  const endTexts = placeEndLabels(
    ends.flatMap((label, k) => {
      const i = lastOf(k);
      return label ? [{ label, x: x(i), y: y(cells[i]![k]!), series: visible[k]!.key }] : [];
    }),
  );

  const order = [...data.keys()].sort((a, b) => x(a) - x(b));
  const points = order.flatMap((i, place): ChartPoint[] => {
    const row = cells[i]!;
    const present = visible.flatMap((one, k) => (row[k] === null ? [] : [{ one, k, value: row[k]! }]));
    if (present.length === 0) return [];
    const at = x(i);
    const before = place > 0 ? x(order[place - 1]!) : 2 * area.left - at - 24;
    const after = place < order.length - 1 ? x(order[place + 1]!) : 2 * context.width - at;
    const from = Math.max(0, (before + at) / 2);
    const total = present.reduce((sum, { value }) => sum + Math.abs(value), 0);
    const heights = present.map(({ k }) => y(spans[i]![k]!.to));
    return [
      {
        x: at,
        y: (Math.min(...heights) + Math.max(...heights)) / 2,
        title: names[i]!,
        details: present.map(({ one, value }) => ({
          label: one.label,
          value: percent ? `${share(total ? value / total : 0)} (${write(value)})` : write(value),
          color: one.lookOf(value, data[i]!, i).color,
        })),
        hit: {
          type: "rect",
          x: from,
          y: 0,
          width: Math.max(0, Math.min(context.width, (at + after) / 2) - from),
          height: context.height,
        },
        active: [
          { type: "shape", part: "crosshair", d: linePath(at, area.top, at, area.bottom) },
          ...present.map(({ one, value }, n) => ({
            type: "shape" as const,
            part: "dot-active",
            d: circlePath(at, heights[n]!, 5),
            color: one.lookOf(value, data[i]!, i).color,
          })),
        ],
        data: data[i],
        index: i,
      },
    ];
  });

  return {
    width: context.width,
    height: context.height,
    // In a stack the first series is at the bottom. Its line stays visible when it is drawn last.
    marks: [...frame.back, ...fills, ...lines.reverse(), ...frame.front, ...dots, ...endTexts],
    points,
    legend,
    swatches,
    patterns,
    table: {
      head: [options.xTitle ?? labels.category, ...visible.map((one) => one.label)],
      rows: cells.map((row, i) => [names[i]!, ...row.map((value) => (value === null ? "–" : write(value)))]),
    },
  };
}

/** Numbers at the end of lines that are close together move apart, until each one can be read. */
function placeEndLabels(labels: { label: string; x: number; y: number; series: string }[]): ChartMark[] {
  const sorted = labels.sort((a, b) => a.y - b.y);
  let last = -Infinity;
  return sorted.map((one) => {
    last = Math.max(one.y, last + 14);
    return text(one.x + 8, last, one.label, "value", "start", { series: one.series });
  });
}
