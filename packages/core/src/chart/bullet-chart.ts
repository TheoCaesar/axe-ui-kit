import { getSidewaysFrame } from "./bar-chart";
import { text } from "./axes";
import { CHART_DEFAULTS, emptyScene, getChartItemColor, getChartLabels, getPickedColor } from "./chart";
import { clamp, fitText, getChartFormatter, getTextWidth, linearScale } from "./scale";
import { boxPath, linePath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPoint,
  ChartScene,
  ChartSwatch,
} from "./types";

export interface BulletItem {
  label: string;
  value: number;
  /** The line to reach. */
  target?: number;
  /** Where the grey areas behind the bar end, such as poor, fair and good: `[50, 75, 100]`. */
  ranges?: readonly number[];
  /** End of the scale of this row. Rows with an own end don't share the axis. */
  max?: number;
  format?: ChartNumberFormat;
  color?: ChartColor;
}

export interface BulletChartOptions {
  data: readonly BulletItem[];
  format?: ChartNumberFormat;
  color?: ChartColor;
  /** Names of the grey areas, from low to high. For the legend and the details. */
  rangeLabels?: readonly string[];
  showValues?: boolean;
}

export const BULLET_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  color: "primary",
  showValues: true,
} as const;

/** A value, its target and how good it is, in the height of one row. */
export function getBulletChart(options: BulletChartOptions, context: ChartContext): ChartScene {
  const { data } = options;
  if (data.length === 0) return emptyScene(context);
  const labels = getChartLabels(context.labels);
  const writers = data.map((one) => getChartFormatter(one.format ?? options.format, context.locale));
  const names = data.map((one) => one.label);
  const { width, height } = context;
  const own = data.some((one) => one.max !== undefined);
  const showValues = options.showValues !== false;
  const valueRoom = showValues
    ? Math.max(...data.map((one, i) => getTextWidth(writers[i]!(one.value), 12))) + 12
    : 0;
  const ends = data.map((one) => Math.max(one.value, one.target ?? 0, ...(one.ranges ?? [])));

  const marks: ChartMark[] = [];
  let left: number;
  let right: number;
  let top = 0;
  let bottom: number;
  let places: ((value: number) => number)[];
  if (own) {
    left = Math.min(Math.max(...names.map((one) => getTextWidth(one))) + 12, width * 0.38);
    right = width - valueRoom;
    bottom = height;
    places = data.map((one, i) => linearScale([0, one.max ?? ends[i]!], [left, right]));
    const band = (bottom - top) / data.length;
    for (const [i, name] of names.entries())
      marks.push(text(left - 10, band * (i + 0.5), fitText(name, left - 12), "category", "end"));
  } else {
    const frame = getSidewaysFrame(
      names,
      ends,
      // Up to the highest value, as empty room behind the last grey would look like one more range.
      { format: options.format, grid: false, yMax: Math.max(...ends) },
      { ...context, width: width - valueRoom },
    );
    ({ left, right, top, bottom } = frame.area);
    places = data.map(() => frame.place);
    marks.push(...frame.back);
  }
  const band = (bottom - top) / data.length;
  const thickness = Math.min(30, band * 0.62);
  const count = Math.max(0, ...data.map((one) => one.ranges?.length ?? 0));
  // Low is the strongest grey, as in the bullet graphs of Stephen Few.
  const greyOf = (index: number, all: number) =>
    `color-mix(in srgb, var(--nexa-color-text) ${Math.round(30 - (index / Math.max(1, all - 1)) * 20)}%, transparent)`;

  const points: ChartPoint[] = [];
  const swatches: ChartSwatch[] = [];
  for (const [i, one] of data.entries()) {
    const place = places[i]!;
    const write = writers[i]!;
    const color = getPickedColor(
      context,
      one.label,
      getChartItemColor(context, one.color ?? options.color, i),
    );
    swatches.push({ id: String(i), key: one.label, label: one.label, color });
    const middle = top + band * (i + 0.5);
    const at = (value: number) => clamp(place(value), left, right);
    const ranges = [...(one.ranges ?? [])].sort((a, b) => a - b);
    let from = left;
    for (const [k, end] of ranges.entries()) {
      const to = at(end);
      marks.push({
        type: "shape",
        part: "range",
        d: boxPath(
          from,
          middle - thickness / 2,
          to - from,
          thickness,
          3,
          k === ranges.length - 1 ? "right" : "none",
        ),
        color: greyOf(k, ranges.length),
      });
      from = to;
    }
    if (ranges.length === 0)
      marks.push({
        type: "shape",
        part: "range",
        d: boxPath(left, middle - thickness / 2, right - left, thickness, 3, "right"),
        color: greyOf(1, 2),
      });
    marks.push({
      type: "shape",
      part: "bar",
      d: boxPath(left, middle - thickness / 6, at(one.value) - left, thickness / 3, 2, "right"),
      color,
      swatch: String(i),
    });
    if (one.target !== undefined) {
      const x = at(one.target);
      marks.push({
        type: "shape",
        part: "target",
        d: linePath(x, middle - thickness * 0.4, x, middle + thickness * 0.4),
      });
    }
    if (showValues) marks.push(text(width, middle, write(one.value), "value", "end"));
    const reached = ranges.findIndex((end) => one.value <= end);
    const name = options.rangeLabels?.[reached < 0 ? ranges.length - 1 : reached];
    points.push({
      x: at(one.value),
      y: middle,
      title: one.label,
      details: [
        { label: labels.value, value: write(one.value), color },
        ...(one.target === undefined ? [] : [{ label: labels.target, value: write(one.target) }]),
        ...(name ? [{ label: "", value: name }] : []),
      ],
      hit: { type: "rect", x: 0, y: top + band * i, width, height: band },
      active: [{ type: "shape", part: "band-active", d: boxPath(0, top + band * i, width, band, 4) }],
      data: one,
      index: i,
      swatch: String(i),
    });
  }
  const names2 = options.rangeLabels ?? [];
  return {
    width,
    height,
    marks,
    points,
    legend: names2.slice(0, count).map((label, i) => ({
      id: String(i),
      label,
      color: greyOf(i, count),
      kind: "box",
      hidden: false,
      toggles: false,
    })),
    swatches,
    patterns: [],
    table: {
      head: [labels.category, labels.value, labels.target],
      rows: data.map((one, i) => [
        one.label,
        writers[i]!(one.value),
        one.target === undefined ? "–" : writers[i]!(one.target),
      ]),
    },
  };
}
