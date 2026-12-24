import {
  getLabelStep,
  getNumberAxis,
  getReferences,
  getUprightFrame,
  readNumber,
  readX,
  text,
  PERCENT,
  type ChartAxisOptions,
  type PlotArea,
} from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartLabels,
  getSeriesLegend,
  getSeriesSwatches,
  resolveChartSeries,
} from "./chart";
import { stackValues, type ChartStack } from "./line-chart";
import { fitText, formatXValue, getChartFormatter, getTextWidth, linearScale } from "./scale";
import { boxPath, linePath } from "./shapes";
import type {
  ChartContext,
  ChartMark,
  ChartPattern,
  ChartPoint,
  ChartScene,
  ChartSeriesInput,
} from "./types";

export const BAR_CHART_ORIENTATIONS = ["horizontal", "vertical"] as const;
export type BarChartOrientation = (typeof BAR_CHART_ORIENTATIONS)[number];

export interface BarChartOptions extends ChartAxisOptions {
  /** One object per category: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  data: readonly object[];
  /** The field with the name of the category. */
  x: string;
  /** Which fields to draw. */
  series: readonly ChartSeriesInput[];
  /** Several series next to each other ("none"), on top of each other, or as parts of 100%. */
  stack?: ChartStack;
  /** Writes the value at the end of each bar, or in it when bars are stacked. Only where it fits. */
  showValues?: boolean;
  /** Thickest a bar gets, in px. */
  maxBarSize?: number;
}

export const BAR_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  stack: "none",
  showValues: false,
  maxBarSize: 36,
  grid: true,
} as const;

/** The same as a BarChart, standing up. */
export const COLUMN_CHART_DEFAULTS = BAR_CHART_DEFAULTS;

/** Corners of the end of a bar. */
export const BAR_RADIUS = 4;
/** Between bars that are next to or on top of each other. */
export const BAR_GAP = 2;

/** Bars. Horizontal ones have room for long names; vertical ones suit months and other steps in time. */
export function getBarChart(
  options: BarChartOptions,
  context: ChartContext,
  orientation: BarChartOrientation = "horizontal",
): ChartScene {
  const { data } = options;
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const series = resolveChartSeries(options.series, context, patterns);
  const visible = series.filter((one) => !one.hidden);
  const legend = getSeriesLegend(series, "box");
  const swatches = getSeriesSwatches(series);
  const write = getChartFormatter(options.format, context.locale);
  const share = getChartFormatter(PERCENT, context.locale);
  const stack = options.stack ?? "none";
  const percent = stack === "percent";
  const upright = orientation === "vertical";

  const cells = data.map((row) => visible.map((one) => readNumber(row, one.key)));
  if (!cells.some((row) => row.some((value) => value !== null))) {
    return emptyScene(context, { legend, swatches, patterns });
  }
  const spans =
    stack === "none"
      ? cells.map((row) => row.map((value) => ({ from: 0, to: value ?? 0 })))
      : stackValues(cells, percent);
  const values = spans.flatMap((row) => row.map((one) => one.to));
  const xs = data.map((row) => readX(row, options.x));

  let area: PlotArea;
  let place: (value: number) => number;
  let center: (index: number) => number;
  let band: number;
  let names: string[];
  let back: ChartMark[];
  let front: ChartMark[];
  if (upright) {
    const frame = getUprightFrame(xs, values, options, context, { percent });
    ({ area, band, names, back, front } = frame);
    [place, center] = [frame.y, frame.x];
  } else {
    names = xs.map((one) => formatXValue(one, options.xFormat, context.locale, false));
    ({ area, place, back, front } = getSidewaysFrame(names, values, options, context, percent));
    band = (area.bottom - area.top) / data.length;
    center = (index) => area.top + band * (index + 0.5);
  }

  const lanes = stack === "none" ? visible.length : 1;
  const thickness = Math.max(
    1,
    Math.min(
      options.maxBarSize ?? BAR_CHART_DEFAULTS.maxBarSize,
      (band * 0.72 - BAR_GAP * (lanes - 1)) / lanes,
    ),
  );
  const group = lanes * thickness + BAR_GAP * (lanes - 1);
  const bars: ChartMark[] = [];
  const texts: ChartMark[] = [];
  const valueStep =
    upright && lanes === 1
      ? getLabelStep(
          cells.flat().map((v) => (v === null ? "" : write(v))),
          band,
        )
      : 1;

  for (const [i, row] of cells.entries()) {
    for (const [k, one] of visible.entries()) {
      const value = row[k] ?? null;
      const span = spans[i]![k]!;
      if (value === null || span.from === span.to) continue;
      const side = center(i) - group / 2 + (stack === "none" ? k * (thickness + BAR_GAP) : 0);
      const from = place(span.from);
      let to = place(span.to);
      const isEnd =
        stack === "none" ||
        !row.some((other, n) => n > k && other !== null && other !== 0 && other < 0 === value < 0);
      // The gap is taken from the piece itself, unless it is very small.
      if (!isEnd && Math.abs(to - from) > 2 * BAR_GAP) to += to > from ? -BAR_GAP : BAR_GAP;
      const [low, high] = [Math.min(from, to), Math.max(from, to)];
      const size = Math.max(high - low, 1);
      const end = upright ? (to < from ? "top" : "bottom") : to > from ? "right" : "left";
      const d = upright
        ? boxPath(side, low, thickness, size, BAR_RADIUS, isEnd ? end : "none")
        : boxPath(low, side, size, thickness, BAR_RADIUS, isEnd ? end : "none");
      const look = one.lookOf(value, data[i]!, i);
      bars.push({ type: "shape", part: "bar", d, ...look, series: one.key });

      if (!options.showValues) continue;
      const label = percent ? share(span.to - span.from) : write(value);
      const labelWidth = getTextWidth(label, 11);
      const middle = side + thickness / 2;
      if (stack !== "none") {
        const fits = upright
          ? size >= 18 && labelWidth + 6 <= thickness
          : size >= labelWidth + 10 && thickness >= 16;
        if (!fits) continue;
        const at = (low + high) / 2;
        texts.push(
          text(upright ? middle : at, upright ? at : middle, label, "inside", "middle", {
            color: look.color,
            series: one.key,
          }),
        );
      } else if (upright) {
        if (lanes === 1 ? i % valueStep === 0 : labelWidth <= thickness + 6)
          texts.push(text(middle, to + (to <= from ? -9 : 9), label, "value", "middle", { series: one.key }));
      } else if (thickness >= 9) {
        const right = to >= from;
        texts.push(
          text(to + (right ? 6 : -6), middle, label, "value", right ? "start" : "end", { series: one.key }),
        );
      }
    }
  }

  const points = cells.flatMap((row, i): ChartPoint[] => {
    const present = visible.flatMap((one, k) => (row[k] === null ? [] : [{ one, k, value: row[k]! }]));
    if (present.length === 0) return [];
    const total = present.reduce((sum, { value }) => sum + Math.abs(value), 0);
    const far = present.map(({ k }) => place(spans[i]![k]!.to));
    const at = center(i);
    const start = at - band / 2;
    const reach = upright ? Math.min(...far) : Math.max(...far);
    const hit = upright
      ? { x: start, y: 0, width: band, height: context.height }
      : { x: 0, y: start, width: context.width, height: band };
    const shade = upright
      ? boxPath(start, area.top, band, area.bottom - area.top, 4)
      : boxPath(area.left, start, area.right - area.left, band, 4);
    return [
      {
        x: upright ? at + group / 2 - 6 : Math.min(reach, area.right),
        y: upright ? (reach + place(0)) / 2 : at,
        title: names[i]!,
        details: [
          ...present.map(({ one, value }) => ({
            label: one.label,
            value: percent ? `${share(total ? value / total : 0)} (${write(value)})` : write(value),
            color: one.lookOf(value, data[i]!, i).color,
          })),
          ...(stack === "stacked" && present.length > 1
            ? [{ label: labels.total, value: write(present.reduce((sum, { value }) => sum + value, 0)) }]
            : []),
        ],
        hit: { type: "rect", ...hit },
        active: [{ type: "shape", part: "band-active", d: shade }],
        data: data[i],
        index: i,
      },
    ];
  });

  return {
    width: context.width,
    height: context.height,
    marks: [...back, ...bars, ...front, ...texts],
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

/** Categories on the left, numbers below. */
export function getSidewaysFrame(
  names: readonly string[],
  values: readonly number[],
  options: ChartAxisOptions & { showValues?: boolean },
  context: ChartContext,
  percent = false,
): { area: PlotArea; place: (value: number) => number; back: ChartMark[]; front: ChartMark[] } {
  const { width, height } = context;
  const widest = Math.max(0, ...names.map((one) => getTextWidth(one)));
  const left = Math.min(widest + 12, width * 0.38);
  const top = options.references?.length ? 18 : 4;
  const bottom = height - 22 - (options.yTitle ? 20 : 0);
  const axis = getNumberAxis(
    values,
    // Numbers next to each other need more room than numbers above each other.
    (width - left) * 0.62,
    percent ? { ...options, format: PERCENT, references: [] } : options,
    context,
  );
  const lastWidth = getTextWidth(axis.tickTexts.at(-1) ?? "") / 2;
  const write = getChartFormatter(options.format, context.locale);
  const valueRoom =
    options.showValues && !percent
      ? Math.max(0, ...values.map((one) => getTextWidth(write(one), 11))) * 0.6
      : 0;
  const right = width - Math.max(lastWidth, valueRoom, 6);
  const area = { left, right, top, bottom };
  const { ticks, tickTexts } = axis;
  const place = linearScale([ticks.min, ticks.max], [left, right]);
  const back: ChartMark[] = [];
  const room = (right - left) / Math.max(1, ticks.values.length - 1);
  const step = getLabelStep(tickTexts, room);
  for (const [i, value] of ticks.values.entries()) {
    const at = Math.round(place(value)) + 0.5;
    if (options.grid !== false || value === 0) {
      back.push({ type: "shape", part: value === 0 ? "axis" : "grid", d: linePath(at, top, at, bottom) });
    }
    if (i % step === 0) back.push(text(at, bottom + 14, tickTexts[i]!, "tick"));
  }
  const band = (bottom - top) / Math.max(1, names.length);
  const every = Math.max(1, Math.ceil(14 / Math.max(1, band)));
  for (const [i, name] of names.entries()) {
    if (i % every === 0)
      back.push(text(left - 10, top + band * (i + 0.5), fitText(name, left - 12), "category", "end"));
  }
  if (options.yTitle) back.push(text((left + right) / 2, height - 8, options.yTitle, "axis-title"));
  return { area, place, back, front: percent ? [] : getReferences(options, context, area, place, true) };
}
