import { getLabelStep, getUprightFrame, text, type ChartAxisOptions } from "./axes";
import { BAR_RADIUS } from "./bar-chart";
import {
  CHART_DEFAULTS,
  emptyScene,
  getChartColor,
  getChartLabels,
  getChartRoleColor,
  getPickedColor,
} from "./chart";
import { getChartFormatter } from "./scale";
import { boxPath, linePath } from "./shapes";
import type {
  ChartColor,
  ChartContext,
  ChartLegendItem,
  ChartMark,
  ChartPattern,
  ChartPoint,
  ChartScene,
} from "./types";

export interface WaterfallStep {
  label: string;
  /** What is added, or taken off when it is below zero. For a total: leave it out to use the sum so far. */
  value?: number;
  /** A bar from zero: the start, the end, or a sum in between. */
  total?: boolean;
  color?: ChartColor;
}

export interface WaterfallChartOptions extends Omit<ChartAxisOptions, "xFormat"> {
  data: readonly WaterfallStep[];
  /** Writes the value above each bar. */
  showValues?: boolean;
  /** Up is good for a profit, and bad for costs. */
  goodWhen?: "up" | "down";
  maxBarSize?: number;
}

export const WATERFALL_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  showValues: true,
  goodWhen: "up",
  maxBarSize: 56,
  grid: true,
} as const;

export interface WaterfallBar {
  from: number;
  to: number;
  kind: "increase" | "decrease" | "total";
}

/** Where each bar starts and ends. */
export function getWaterfallBars(data: readonly WaterfallStep[]): WaterfallBar[] {
  let sum = 0;
  return data.map((step) => {
    if (step.total) {
      sum = step.value ?? sum;
      return { from: 0, to: sum, kind: "total" };
    }
    const from = sum;
    sum += step.value ?? 0;
    return { from, to: sum, kind: sum < from ? "decrease" : "increase" };
  });
}

export function getWaterfallChart(options: WaterfallChartOptions, context: ChartContext): ChartScene {
  const { data } = options;
  if (data.length === 0) return emptyScene(context);
  const labels = getChartLabels(context.labels);
  const write = getChartFormatter(options.format, context.locale);
  const bars = getWaterfallBars(data);
  const goodUp = options.goodWhen !== "down";
  const colors = {
    increase: getPickedColor(
      context,
      "increase",
      getChartRoleColor(context, 0, goodUp ? "success" : "danger"),
    ),
    decrease: getPickedColor(
      context,
      "decrease",
      getChartRoleColor(context, 1, goodUp ? "danger" : "success"),
    ),
    total: getPickedColor(context, "total", getChartRoleColor(context, 2, "primary")),
  };
  const patterns: ChartPattern[] = context.patterns
    ? [
        { variant: 0, color: colors.increase },
        { variant: 1, color: colors.decrease },
      ]
    : [];
  const patternOf = { increase: 0, decrease: 1, total: undefined };
  const signed = (bar: WaterfallBar) => {
    const value = write(Math.abs(bar.to - bar.from));
    return bar.kind === "total" ? write(bar.to) : `${bar.kind === "decrease" ? "−" : "+"}${value}`;
  };
  // Room for the text above the highest bar.
  const values = bars.flatMap((bar) => [bar.from, bar.to]);
  const frame = getUprightFrame(
    data.map((one) => one.label),
    values,
    options,
    context,
  );
  const { area, band, x, y, names, back, front } = frame;
  const size = Math.min(options.maxBarSize ?? WATERFALL_CHART_DEFAULTS.maxBarSize, band * 0.72);
  const marks: ChartMark[] = [];
  const texts: ChartMark[] = [];
  const step = getLabelStep(bars.map(signed), band + 8);
  const points = bars.map((bar, i): ChartPoint => {
    const own = data[i]!.color;
    const color = own === undefined ? colors[bar.kind] : getChartColor(own, i, context.colors);
    const left = x(i) - size / 2;
    const [from, to] = [y(bar.from), y(bar.to)];
    const top = Math.min(from, to);
    const up = to <= from;
    const d = boxPath(left, top, size, Math.max(1.5, Math.abs(to - from)), BAR_RADIUS, up ? "top" : "bottom");
    marks.push({
      type: "shape",
      part: "bar",
      d,
      color,
      pattern: context.patterns && own === undefined ? patternOf[bar.kind] : undefined,
      swatch: bar.kind,
    });
    if (i < bars.length - 1) {
      marks.push({
        type: "shape",
        part: "connector",
        d: linePath(left + size + 1, to, x(i + 1) - size / 2 - 1, to),
      });
    }
    if (options.showValues !== false && i % step === 0) {
      // Above the bar, but below one that goes down when there is no room.
      const above = top - 9;
      texts.push(text(x(i), above < 6 ? Math.max(from, to) + 9 : above, signed(bar), "value"));
    }
    return {
      x: left + size - 4,
      y: (from + to) / 2,
      title: names[i]!,
      details: [
        {
          label: bar.kind === "total" ? labels.total : labels[bar.kind],
          value: signed(bar),
          color,
        },
        ...(bar.kind === "total" ? [] : [{ label: labels.total, value: write(bar.to) }]),
      ],
      hit: { type: "rect", x: x(i) - band / 2, y: 0, width: band, height: context.height },
      active: [
        {
          type: "shape",
          part: "band-active",
          d: boxPath(x(i) - band / 2, area.top, band, area.bottom - area.top, 4),
        },
      ],
      data: data[i],
      index: i,
      swatch: bar.kind,
    };
  });
  const kinds = (["increase", "decrease", "total"] as const).filter((kind) =>
    bars.some((bar) => bar.kind === kind),
  );
  return {
    width: context.width,
    height: context.height,
    marks: [...back, ...marks, ...front, ...texts],
    points,
    legend: kinds.map((kind): ChartLegendItem => ({
      id: kind,
      label: labels[kind],
      color: colors[kind],
      kind: "box",
      pattern: context.patterns ? patternOf[kind] : undefined,
      hidden: false,
      toggles: false,
    })),
    swatches: kinds.map((kind) => ({ id: kind, key: kind, label: labels[kind], color: colors[kind] })),
    patterns,
    table: {
      head: [options.xTitle ?? labels.category, labels.change, labels.total],
      rows: bars.map((bar, i) => [names[i]!, bar.kind === "total" ? "–" : signed(bar), write(bar.to)]),
    },
  };
}
