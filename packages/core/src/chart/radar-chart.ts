import { readNumber, readX, text } from "./axes";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartLabels,
  getSeriesLegend,
  getSeriesSwatches,
  resolveChartSeries,
} from "./chart";
import { fitText, getChartFormatter, getNiceTicks, getTextWidth, getTickFormatter } from "./scale";
import { circlePath, linePath, markerPath, onCircle, polygonPath } from "./shapes";
import type {
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPattern,
  ChartPoint,
  ChartScene,
  ChartSeriesInput,
} from "./types";

export const RADAR_CHART_GRIDS = ["polygon", "circle"] as const;
export type RadarChartGrid = (typeof RADAR_CHART_GRIDS)[number];

export interface RadarChartOptions {
  /** One object per corner: `{ skill: "Speed", team: 70, average: 55 }`. Three or more. */
  data: readonly object[];
  /** The field with the name of the corner. */
  x: string;
  series: readonly ChartSeriesInput[];
  /** The outer edge. Default: a round number above your data. */
  max?: number;
  grid?: RadarChartGrid;
  dots?: boolean;
  /** Fills the shapes. Off when many of them overlap. */
  filled?: boolean;
  format?: ChartNumberFormat;
}

export const RADAR_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  grid: "polygon",
  dots: true,
  filled: true,
} as const;

export function getRadarChart(options: RadarChartOptions, context: ChartContext): ChartScene {
  const { data } = options;
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const series = resolveChartSeries(options.series, context, patterns);
  const legend = getSeriesLegend(series, "line");
  const swatches = getSeriesSwatches(series);
  const visible = series.filter((one) => !one.hidden);
  const cells = data.map((row) => visible.map((one) => readNumber(row, one.key)));
  const values = cells.flat().filter((value) => value !== null);
  if (data.length < 3 || values.length === 0) return emptyScene(context, { legend, swatches, patterns });

  const write = getChartFormatter(options.format, context.locale);
  const names = data.map((row) => String(readX(row, options.x)));
  const { width, height } = context;
  const [cx, cy] = [width / 2, height / 2];
  const widest = Math.min(Math.max(...names.map((one) => getTextWidth(one))), width * 0.24);
  const radius = Math.max(30, Math.min(height / 2 - 24, width / 2 - widest - 12));
  const ticks = getNiceTicks(0, Math.max(...values), 4, { min: 0, max: options.max });
  const angle = (i: number) => (i / data.length) * 2 * Math.PI;
  const at = (i: number, value: number) =>
    onCircle(cx, cy, (Math.min(Math.max(0, value), ticks.max) / ticks.max) * radius, angle(i));
  const tickText = getTickFormatter(ticks, options.format, context.locale);

  const marks: ChartMark[] = [];
  const front: ChartMark[] = [];
  for (const value of ticks.values) {
    if (value === 0) continue;
    const r = (value / ticks.max) * radius;
    marks.push({
      type: "shape",
      part: "grid",
      d:
        options.grid === "circle"
          ? circlePath(cx, cy, r)
          : polygonPath(names.map((_, i) => onCircle(cx, cy, r, angle(i)))),
    });
    front.push(text(cx + 4, cy - r + 8, tickText(value), "tick-small", "start"));
  }
  for (const [i, name] of names.entries()) {
    const edge = onCircle(cx, cy, radius, angle(i));
    marks.push({ type: "shape", part: "grid", d: linePath(cx, cy, edge.x, edge.y) });
    const place = onCircle(cx, cy, radius + 12, angle(i));
    const side = Math.sin(angle(i));
    const anchor = Math.abs(side) < 0.1 ? "middle" : side > 0 ? "start" : "end";
    marks.push(
      text(
        place.x,
        place.y,
        fitText(name, anchor === "middle" ? width * 0.8 : widest + 4),
        "category",
        anchor,
      ),
    );
  }
  for (const [k, one] of visible.entries()) {
    const corners = cells.map((row, i) => at(i, row[k] ?? 0));
    const shared = { type: "shape", color: one.color, series: one.key } as const;
    if (options.filled !== false)
      marks.push({ ...shared, part: "area", d: polygonPath(corners), pattern: one.pattern });
    marks.push({ ...shared, part: "line", d: polygonPath(corners), dash: one.dash });
    if (options.dots !== false)
      for (const [i, p] of corners.entries()) {
        const value = cells[i]![k];
        if (value === null || value === undefined) continue;
        const { color } = one.lookOf(value, data[i]!, i);
        front.push({ ...shared, part: "dot", d: markerPath(one.marker, p.x, p.y, 4), color });
      }
  }

  const step = (2 * Math.PI) / data.length;
  const points = names.map((name, i): ChartPoint => {
    const row = cells[i]!;
    const edge = onCircle(cx, cy, radius, angle(i));
    const present = visible.flatMap((one, k) => (row[k] === null ? [] : [{ one, value: row[k]! }]));
    const far = Math.max(0, ...present.map(({ value }) => value));
    return {
      ...at(i, far),
      title: name,
      details: present.map(({ one, value }) => ({
        label: one.label,
        value: write(value),
        color: one.lookOf(value, data[i]!, i).color,
      })),
      hit: {
        type: "arc",
        x: cx,
        y: cy,
        inner: 0,
        outer: radius + 40,
        start: angle(i) - step / 2,
        end: angle(i) + step / 2,
      },
      active: [
        { type: "shape", part: "crosshair", d: linePath(cx, cy, edge.x, edge.y) },
        ...present.map(({ one, value }) => {
          const p = at(i, value);
          return {
            type: "shape" as const,
            part: "dot-active",
            d: circlePath(p.x, p.y, 5),
            color: one.lookOf(value, data[i]!, i).color,
          };
        }),
      ],
      data: data[i],
      index: i,
    };
  });
  return {
    width,
    height,
    marks: [...marks, ...front],
    points,
    legend,
    swatches,
    patterns,
    table: {
      head: [labels.category, ...visible.map((one) => one.label)],
      rows: cells.map((row, i) => [names[i]!, ...row.map((value) => (value === null ? "–" : write(value)))]),
    },
  };
}
