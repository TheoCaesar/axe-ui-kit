import { PERCENT, text } from "./axes";
import {
  CHART_DEFAULTS,
  getChartColor,
  getChartItemColor,
  getChartRoleColor,
  getChartLabels,
  getPickedColor,
  getSeriesLegend,
  getSeriesSwatches,
  resolveChartSeries,
  emptyScene,
} from "./chart";
import { clamp, getChartFormatter, getTextWidth } from "./scale";
import { arcPath, onCircle, polygonPath, circlePath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartMark,
  ChartNumberFormat,
  ChartPattern,
  ChartPoint,
  ChartScene,
} from "./types";

// ---------- Gauge ----------

export const GAUGE_SHAPES = ["arc", "half"] as const;
/** "arc": three quarters of a circle. "half": the upper half. */
export type GaugeShape = (typeof GAUGE_SHAPES)[number];
export const GAUGE_VARIANTS = ["bar", "needle"] as const;
/** "bar": an arc that fills. "needle": a pointer over the ranges, like the speedometer of a car. */
export type GaugeVariant = (typeof GAUGE_VARIANTS)[number];

/** A part of the scale with a meaning, such as "Good". It starts where the one before it ends. */
export interface GaugeRange {
  to: number;
  label: string;
  color?: ChartColor;
}

export interface GaugeOptions {
  value: number;
  min?: number;
  max?: number;
  shape?: GaugeShape;
  variant?: GaugeVariant;
  /** Without ranges, the color of the arc. */
  color?: ChartColor;
  /** From low to high. The arc gets the colour of the range the value is in, and its name is shown. */
  ranges?: readonly GaugeRange[];
  /** A line across the arc, such as a goal. */
  target?: number;
  format?: ChartNumberFormat;
  /** Text under the number. Default: the name of the range. */
  caption?: string;
  /** The numbers at both ends. */
  showLimits?: boolean;
}

export const GAUGE_DEFAULTS = {
  ...CHART_DEFAULTS,
  min: 0,
  max: 100,
  shape: "arc",
  variant: "bar",
  color: "primary",
  showLimits: true,
} as const;

const RANGE_COLORS: ChartColor[] = ["danger", "warning", "success", "info"];

/** The range a value is in. The last one also holds everything above it. */
export function getGaugeRange(value: number, ranges: readonly GaugeRange[]): number {
  const index = ranges.findIndex((one) => value <= one.to);
  return index < 0 ? ranges.length - 1 : index;
}

export function getGauge(options: GaugeOptions, context: ChartContext): ChartScene {
  const { value, ranges = [] } = options;
  const min = options.min ?? GAUGE_DEFAULTS.min;
  const max = Math.max(options.max ?? GAUGE_DEFAULTS.max, min + 1e-9);
  const half = options.shape === "half";
  const needle = options.variant === "needle";
  const labels = getChartLabels(context.labels);
  const write = getChartFormatter(options.format, context.locale);
  const { width, height } = context;

  const reach = half ? Math.PI / 2 : (3 * Math.PI) / 4;
  const limits = options.showLimits !== false;
  const below = half ? (limits ? 22 : 6) : 0;
  // An arc ends below its middle, with half its thickness and the limits still under that.
  const radius = Math.max(
    20,
    Math.min(width / 2 - 6, half ? height - below - 6 : limits ? (height - 26) / 1.82 : (height - 12) / 1.78),
  );
  const cx = width / 2;
  const cy = half
    ? (height - below - radius) / 2 + radius
    : (height - radius * (limits ? 1.82 : 1.78) - (limits ? 14 : 0)) / 2 + radius;
  const thickness = clamp(radius * 0.17, 8, 26);
  const r = radius - thickness / 2;
  const at = (v: number) => -reach + ((clamp(v, min, max) - min) / (max - min)) * 2 * reach;

  const active = ranges.length > 0 ? getGaugeRange(value, ranges) : -1;
  const colorOf = (index: number) => {
    const range = ranges[index]!;
    const own =
      range.color === undefined
        ? getChartRoleColor(context, index, RANGE_COLORS[index] ?? index + 1)
        : getChartColor(range.color, index, context.colors);
    return getPickedColor(context, range.label, own);
  };
  const color =
    active >= 0
      ? colorOf(active)
      : getPickedColor(context, "value", getChartItemColor(context, options.color, 0));
  const caption = options.caption ?? ranges[active]?.label;
  const patterns: ChartPattern[] = [];
  const marks: ChartMark[] = [];
  const points: ChartPoint[] = [];
  // A stroke with a round end sticks out by half its thickness.
  const cap = thickness / 2 / r;
  const swatches =
    ranges.length > 0
      ? ranges.map((one, i) => ({ id: String(i), key: one.label, label: one.label, color: colorOf(i) }))
      : [{ id: "value", key: "value", label: labels.value, color }];
  const activeId = active >= 0 ? String(active) : "value";
  const ring = (part: string, from: number, to: number, ringColor: string, swatch = activeId): ChartMark => ({
    type: "shape",
    swatch,
    part,
    d: arcPath(cx, cy, r, from, to),
    color: ringColor,
    width: thickness,
  });

  const bands = ranges.map((range, i) => ({
    range,
    from: at(i === 0 ? min : ranges[i - 1]!.to),
    to: at(i === ranges.length - 1 ? max : range.to),
    low: i === 0 ? min : ranges[i - 1]!.to,
  }));
  if (needle || ranges.length > 0) {
    // Ranges are shown as pieces: in full with a needle, and as a soft track behind the bar.
    for (const [i, band] of bands.entries()) {
      const gap = 1.5 / r;
      marks.push(
        ring(
          needle ? "ring-flat" : "track-flat",
          band.from + (i ? gap : 0),
          band.to - (i < bands.length - 1 ? gap : 0),
          colorOf(i),
          String(i),
        ),
      );
    }
    if (bands.length === 0) marks.push(ring("ring-flat", -reach, reach, color));
  } else {
    marks.push(ring("track", -reach + cap, reach - cap, color));
  }
  if (!needle) {
    const flat = ranges.length > 0;
    const [from, to] = flat ? [-reach, at(value)] : [-reach + cap, Math.max(at(value) - cap, -reach + cap)];
    if (value > min) marks.push(ring(flat ? "ring-flat" : "ring", from, to + (flat ? 0 : 1e-4), color));
  }
  if (options.target !== undefined) {
    const angle = at(options.target);
    const a = onCircle(cx, cy, radius + 3, angle);
    const b = onCircle(cx, cy, radius - thickness - 3, angle);
    marks.push({
      type: "shape",
      part: "target",
      d: `M${a.x.toFixed(2)} ${a.y.toFixed(2)}L${b.x.toFixed(2)} ${b.y.toFixed(2)}`,
    });
  }
  if (needle) {
    const angle = at(value);
    const tip = onCircle(cx, cy, radius - thickness - 6, angle);
    const wide = Math.max(3, radius * 0.045);
    // Drawn in the same direction as the circle, or there would be a hole where they overlap.
    const sides = [onCircle(cx, cy, wide, angle + Math.PI / 2), onCircle(cx, cy, wide, angle - Math.PI / 2)];
    marks.push({
      type: "shape",
      part: "needle",
      d: polygonPath([sides[0]!, tip, sides[1]!]) + circlePath(cx, cy, wide * 1.5),
    });
  }

  const number = write(value);
  const lowest = half ? cy : cy + radius * Math.SQRT1_2;
  // A needle turns in the middle, so there the number goes below it.
  const numberY = needle
    ? half
      ? cy - radius * 0.32
      : cy + radius * 0.42
    : half
      ? cy - (caption ? 26 : 12)
      : cy - (caption ? 6 : 0);
  if (needle && half) {
    marks.push(text(cx, height - 9, [number, caption].filter(Boolean).join(" · "), "value-strong"));
  } else {
    marks.push(text(cx, numberY, number, radius < 70 ? "center-value-small" : "center-value"));
    if (caption) marks.push(text(cx, numberY + (radius < 70 ? 16 : 24), caption, "center-label"));
  }
  if (limits) {
    const side = r * Math.sin(reach);
    marks.push(
      text(cx - side, lowest + (half ? 13 : thickness * 0.6 + 8), write(min), "tick"),
      text(cx + side, lowest + (half ? 13 : thickness * 0.6 + 8), write(max), "tick"),
    );
  }

  const own = {
    title: caption ?? labels.value,
    details: [
      { label: labels.value, value: number, color },
      ...(options.target === undefined ? [] : [{ label: labels.target, value: write(options.target) }]),
    ],
    data: value,
    index: 0,
    swatch: activeId,
  };
  const inner = radius - thickness - 4;
  if (ranges.length === 0) {
    points.push({
      ...onCircle(cx, cy, r, at(value)),
      ...own,
      hit: { type: "arc", x: cx, y: cy, inner: 0, outer: radius + 6, start: -Math.PI, end: Math.PI },
      active: [],
    });
  } else {
    points.push({
      x: cx,
      y: cy - radius * 0.3,
      ...own,
      hit: { type: "arc", x: cx, y: cy, inner: 0, outer: inner, start: -Math.PI, end: Math.PI },
      active: [],
    });
    for (const [i, band] of bands.entries()) {
      const middle = (band.from + band.to) / 2;
      points.push({
        ...onCircle(cx, cy, r, middle),
        title: band.range.label,
        details: [
          {
            label: "",
            value: `${write(band.low)} – ${write(i === bands.length - 1 ? max : band.range.to)}`,
            color: colorOf(i),
          },
        ],
        hit: { type: "arc", x: cx, y: cy, inner, outer: radius + 6, start: band.from, end: band.to },
        active: [{ type: "shape", part: "ring-outline", d: arcPath(cx, cy, radius + 3, band.from, band.to) }],
        data: band.range,
        index: i,
        swatch: String(i),
      });
    }
  }
  return {
    width,
    height,
    marks,
    points,
    legend: ranges.map((range, i) => ({
      id: String(i),
      label: range.label,
      color: colorOf(i),
      kind: "box",
      hidden: false,
      toggles: false,
    })),
    swatches,
    patterns,
    table: {
      head: [labels.category, labels.value],
      rows: [
        [own.title, number],
        ...(options.target === undefined ? [] : [[labels.target, write(options.target)]]),
        [labels.minimum, write(min)],
        [labels.maximum, write(max)],
      ],
    },
    summary: [number, caption].filter(Boolean).join(", "),
  };
}

// ---------- ActivityGauge ----------

export interface ActivityRing {
  label: string;
  value: number;
  /** What a full ring stands for. Default: 100. */
  max?: number;
  color?: ChartColor;
}

export interface ActivityGaugeOptions {
  /** From the outside to the inside. More than four are hard to read. */
  data: readonly ActivityRing[];
  format?: ChartNumberFormat;
  centerValue?: string;
  centerLabel?: string;
  /** In px. Default: what fits. */
  thickness?: number;
}

export const ACTIVITY_GAUGE_DEFAULTS = { ...CHART_DEFAULTS } as const;

/** Rings around each other, each filled as far as its value. */
export function getActivityGauge(options: ActivityGaugeOptions, context: ChartContext): ChartScene {
  const labels = getChartLabels(context.labels);
  const patterns: ChartPattern[] = [];
  const all = resolveChartSeries(
    options.data.map((one, i) => ({
      key: String(i),
      colorKey: one.label,
      label: one.label,
      color: one.color,
    })),
    { ...context, patterns: false },
    patterns,
  );
  const legend = getSeriesLegend(all, "box");
  const swatches = getSeriesSwatches(all);
  const visible = all.filter((one) => !one.hidden);
  if (visible.length === 0) return emptyScene(context, { legend, swatches });
  const write = getChartFormatter(options.format, context.locale);
  const share = getChartFormatter(PERCENT, context.locale);
  const { width, height } = context;
  const [cx, cy] = [width / 2, height / 2];
  const outer = Math.max(20, Math.min(width, height) / 2 - 6);
  const hasCenter = Boolean(options.centerValue || options.centerLabel);
  // Room in the middle for the text, if there is one.
  const room = outer * (hasCenter ? 0.55 : 0.75);
  const gap = 4;
  const thickness = Math.max(
    3,
    Math.min(options.thickness ?? 22, (room - gap * (visible.length - 1)) / visible.length),
  );
  const marks: ChartMark[] = [];
  const points: ChartPoint[] = [];
  for (const [i, look] of visible.entries()) {
    const ring = options.data[look.index]!;
    const max = ring.max ?? 100;
    const part = max > 0 ? ring.value / max : 0;
    const r = outer - thickness / 2 - i * (thickness + gap);
    if (r < thickness / 2) break;
    const cap = thickness / 2 / r;
    const end = clamp(part, 0, 1) * 2 * Math.PI;
    const shared = { type: "shape", color: look.color, series: look.key, width: thickness } as const;
    marks.push({ ...shared, part: "track", d: circlePath(cx, cy, r) });
    if (part >= 1) marks.push({ ...shared, part: "ring", d: circlePath(cx, cy, r) });
    else if (part > 0)
      marks.push({ ...shared, part: "ring", d: arcPath(cx, cy, r, cap, Math.max(end - cap, cap + 1e-4)) });
    points.push({
      ...onCircle(cx, cy, r, Math.min(end, Math.PI / 2)),
      title: ring.label,
      details: [
        { label: labels.value, value: write(ring.value), color: look.color },
        ...(ring.max === undefined
          ? []
          : [
              { label: labels.target, value: write(max) },
              { label: labels.share, value: share(part) },
            ]),
      ],
      hit: {
        type: "arc",
        x: cx,
        y: cy,
        inner: r - thickness / 2 - gap / 2,
        outer: r + thickness / 2 + gap / 2,
        start: 0,
        end: 2 * Math.PI,
      },
      active: [
        { type: "shape", part: "ring-outline", d: circlePath(cx, cy, r + thickness / 2 + 1) },
        { type: "shape", part: "ring-outline", d: circlePath(cx, cy, r - thickness / 2 - 1) },
      ],
      data: ring,
      index: look.index,
      series: look.key,
    });
  }
  const { centerValue, centerLabel } = options;
  if (centerValue) {
    const small = getTextWidth(centerValue, 26) > 2 * (outer - room) - 8;
    marks.push(
      text(cx, centerLabel ? cy - 8 : cy, centerValue, small ? "center-value-small" : "center-value"),
    );
  }
  if (centerLabel) marks.push(text(cx, centerValue ? cy + 15 : cy, centerLabel, "center-label"));
  return {
    width,
    height,
    marks,
    points,
    legend,
    swatches,
    patterns,
    table: {
      head: [labels.category, labels.value, labels.target],
      rows: options.data.map((one) => [one.label, write(one.value), write(one.max ?? 100)]),
    },
    summary: [centerLabel, centerValue].filter(Boolean).join(" ") || undefined,
  };
}
