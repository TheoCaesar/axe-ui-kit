import { PERCENT, text } from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartLabels,
  getSeriesLegend,
  getSeriesSwatches,
  resolveChartSeries,
} from "./chart";
import { getChartFormatter, getTextWidth } from "./scale";
import { onCircle, slicePath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPattern,
  ChartPoint,
  ChartScene,
} from "./types";

export interface PieSlice {
  label: string;
  value: number;
  color?: ChartColor;
}

export const PIE_CHART_VALUES = ["none", "percent", "value", "label"] as const;
/** What is written in the slices. Only where it fits. */
export type PieChartValues = (typeof PIE_CHART_VALUES)[number];

export interface PieChartOptions {
  data: readonly PieSlice[];
  format?: ChartNumberFormat;
  showValues?: PieChartValues;
  /** More slices than this are hard to compare. The smallest ones become one slice, "Other". */
  maxSlices?: number;
}
export interface DonutChartOptions extends PieChartOptions {
  /** Large text in the middle, such as the total. */
  centerValue?: string;
  /** Small text under it. */
  centerLabel?: string;
}

export const PIE_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  showValues: "percent",
  maxSlices: 8,
} as const;

interface Slice extends PieSlice {
  /** Undefined for "Other". */
  index?: number;
  members?: PieSlice[];
}

/** Keeps the largest slices, in their own order, and adds up the others. */
export function groupSlices(data: readonly PieSlice[], max: number, other: string): Slice[] {
  const usable = data.flatMap((one, index) => (one.value > 0 ? [{ ...one, index }] : []));
  if (usable.length <= Math.max(2, max)) return usable;
  const kept = new Set(
    [...usable]
      .sort((a, b) => b.value - a.value)
      .slice(0, Math.max(2, max) - 1)
      .map((one) => one.index),
  );
  const rest = usable.filter((one) => !kept.has(one.index));
  return [
    ...usable.filter((one) => kept.has(one.index)),
    {
      label: other,
      value: rest.reduce((sum, one) => sum + one.value, 0),
      color: "neutral",
      members: rest,
    },
  ];
}

export const getPieChart = (options: PieChartOptions, context: ChartContext): ChartScene =>
  drawPie(options, context, 0);
export const getDonutChart = (options: DonutChartOptions, context: ChartContext): ChartScene =>
  drawPie(options, context, 0.64);

function drawPie(options: DonutChartOptions, context: ChartContext, hole: number): ChartScene {
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const slices = groupSlices(options.data, options.maxSlices ?? PIE_CHART_DEFAULTS.maxSlices, labels.other);
  // The place in the list is the id, as two slices may have the same name.
  const all = resolveChartSeries(
    slices.map((one, i) => ({
      key: String(one.index ?? "other"),
      colorKey: one.label,
      label: one.label,
      color: one.color ?? i + 1,
    })),
    context,
    patterns,
  );
  const legend = getSeriesLegend(all, "box");
  const swatches = getSeriesSwatches(all);
  const visible = slices.flatMap((slice, i) => (all[i]!.hidden ? [] : [{ slice, look: all[i]! }]));
  const total = visible.reduce((sum, one) => sum + one.slice.value, 0);
  if (total <= 0) return emptyScene(context, { legend, swatches, patterns });

  const write = getChartFormatter(options.format, context.locale);
  const share = getChartFormatter(PERCENT, context.locale);
  const show = options.showValues ?? PIE_CHART_DEFAULTS.showValues;
  const { width, height } = context;
  const [cx, cy] = [width / 2, height / 2];
  const outer = Math.max(10, Math.min(width, height) / 2 - 6);
  const inner = outer * hole;
  const marks: ChartMark[] = [];
  const texts: ChartMark[] = [];
  const points: ChartPoint[] = [];
  let angle = 0;
  for (const { slice, look } of visible) {
    const turn = (slice.value / total) * 2 * Math.PI;
    const [start, end] = [angle, angle + turn];
    angle = end;
    const d = slicePath(cx, cy, inner, outer, start, end, 2);
    marks.push({
      type: "shape",
      part: "slice",
      d,
      color: look.color,
      pattern: look.pattern,
      series: look.key,
    });
    const middle = onCircle(cx, cy, hole ? (inner + outer) / 2 : outer * 0.66, start + turn / 2);
    if (show !== "none") {
      const label =
        show === "percent" ? share(slice.value / total) : show === "value" ? write(slice.value) : slice.label;
      const labelWidth = getTextWidth(label, 12);
      // Does it fit between the two sides, and in the ring?
      const chord = 2 * (hole ? (inner + outer) / 2 : outer * 0.66) * Math.sin(Math.min(Math.PI, turn) / 2);
      if (chord >= Math.max(labelWidth * 0.8, 18) + 4 && (outer - inner) * 0.95 >= labelWidth)
        texts.push(
          text(middle.x, middle.y, label, "inside", "middle", { color: look.color, series: look.key }),
        );
    }
    points.push({
      ...middle,
      title: slice.label,
      details: [
        { label: labels.value, value: write(slice.value), color: look.color },
        { label: labels.share, value: share(slice.value / total) },
        ...(slice.members ?? []).slice(0, 6).map((one) => ({ label: one.label, value: write(one.value) })),
      ],
      hit: { type: "arc", x: cx, y: cy, inner, outer: outer + 4, start, end },
      active: [{ type: "shape", part: "outline", d }],
      data: slice.members ?? options.data[slice.index!],
      index: slice.index ?? -1,
      series: look.key,
    });
  }
  if (options.centerValue)
    texts.push(text(cx, options.centerLabel ? cy - 8 : cy, options.centerValue, "center-value"));
  if (options.centerLabel)
    texts.push(text(cx, options.centerValue ? cy + 16 : cy, options.centerLabel, "center-label"));
  const sum = options.data.reduce((all, one) => all + Math.max(0, one.value), 0);
  return {
    width,
    height,
    marks: [...marks, ...texts],
    points,
    legend,
    swatches,
    patterns,
    table: {
      head: [labels.category, labels.value, labels.share],
      rows: options.data.map((one) => [
        one.label,
        write(one.value),
        share(sum ? Math.max(0, one.value) / sum : 0),
      ]),
    },
    summary: [options.centerLabel, options.centerValue].filter(Boolean).join(" ") || undefined,
  };
}
