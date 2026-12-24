import { getUprightFrame, isNumber, type ChartAxisOptions } from "./axes";
import { CHART_DEFAULTS, emptyScene, getChartLabels, getChartRoleColor, getPickedColor } from "./chart";
import { formatXValue, getChartFormatter } from "./scale";
import { boxPath, linePath } from "./shapes";
import type { ChartContext, ChartMark, ChartNumberFormat, ChartPoint, ChartScene } from "./types";

export interface Candle {
  /** A date such as "2026-12-24", or a time. */
  x: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CandlestickChartOptions extends ChartAxisOptions {
  /** Oldest first. Days without trade can be left out: they take no room. */
  data: readonly Candle[];
  /** Bars at the bottom with how much was traded. */
  showVolume?: boolean;
  volumeFormat?: ChartNumberFormat;
}

export const CANDLESTICK_CHART_DEFAULTS = {
  ...CHART_DEFAULTS,
  showVolume: false,
  grid: true,
} as const;

const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** Candles that went up are open, those that went down are filled. So you can tell them apart without colour too. */
export function getCandlestickChart(options: CandlestickChartOptions, context: ChartContext): ChartScene {
  const { data } = options;
  if (data.length === 0) return emptyScene(context);
  const labels = getChartLabels(context.labels);
  const write = getChartFormatter(options.format, context.locale);
  const writeVolume = getChartFormatter(
    options.volumeFormat ?? { notation: "compact", maximumFractionDigits: 1 },
    context.locale,
  );
  const largest = Math.max(0, ...data.map((one) => one.volume ?? 0));
  const volume = options.showVolume === true && largest > 0;
  const volumeHeight = volume ? Math.round(context.height * 0.18) : 0;
  // The prices use the upper part. The dates stay at the bottom, under the volume.
  const isDates = data.every((one) => /^\d{4}-\d{2}-\d{2}/.test(one.x));
  const frame = getUprightFrame(
    data.map((one) => one.x),
    data.flatMap((one) => [one.low, one.high]),
    { ...options, xFormat: options.xFormat ?? (isDates ? SHORT_DATE : undefined) },
    { ...context, height: context.height - volumeHeight },
    { from: "data" },
  );
  const { area, band, x, y, back, front } = frame;
  const bottom = context.height - (context.height - volumeHeight - area.bottom);
  const labelMarks = back.map((mark) =>
    mark.type === "text" && mark.y > area.bottom + 4 ? { ...mark, y: mark.y + volumeHeight } : mark,
  );
  const names = data.map((one) => formatXValue(one.x, options.xFormat, context.locale, isDates));
  const size = Math.max(1.5, Math.min(14, band * 0.66));
  const up = getPickedColor(context, "increase", getChartRoleColor(context, 0, "success"));
  const down = getPickedColor(context, "decrease", getChartRoleColor(context, 1, "danger"));
  const percent = new Intl.NumberFormat(context.locale, {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  });
  const marks: ChartMark[] = [];
  const points = data.map((one, i): ChartPoint => {
    const rose = one.close >= one.open;
    const color = rose ? up : down;
    const swatch = rose ? "up" : "down";
    const at = x(i);
    const [top, base] = [y(Math.max(one.open, one.close)), y(Math.min(one.open, one.close))];
    marks.push({
      type: "shape",
      part: "wick",
      d: linePath(at, y(one.high), at, top) + linePath(at, base, at, y(one.low)),
      color,
      swatch,
    });
    const height = Math.max(1, base - top);
    // Very thin candles have no room for an open middle.
    const open = rose && size >= 5;
    marks.push({
      type: "shape",
      part: open ? "candle-open" : "candle",
      d: open
        ? boxPath(at - size / 2 + 0.75, top + 0.75, size - 1.5, Math.max(0.5, height - 1.5), 1)
        : boxPath(at - size / 2, top, size, height, 1),
      color,
      swatch,
    });
    if (volume && one.volume) {
      const h = (one.volume / largest) * (volumeHeight - 8);
      marks.push({
        type: "shape",
        part: "volume",
        d: boxPath(at - size / 2, bottom - h, size, h, 1),
        color,
        swatch,
      });
    }
    return {
      x: at + band / 2,
      y: (y(one.high) + y(one.low)) / 2,
      title: names[i]!,
      details: [
        { label: labels.open, value: write(one.open) },
        { label: labels.high, value: write(one.high) },
        { label: labels.low, value: write(one.low) },
        { label: labels.close, value: write(one.close), color },
        ...(one.open
          ? [{ label: labels.change, value: percent.format((one.close - one.open) / one.open) }]
          : []),
        ...(isNumber(one.volume) ? [{ label: labels.volume, value: writeVolume(one.volume) }] : []),
      ],
      hit: { type: "rect", x: at - band / 2, y: 0, width: band, height: context.height },
      active: [{ type: "shape", part: "crosshair", d: linePath(at, area.top, at, bottom) }],
      data: one,
      index: i,
      swatch,
    };
  });
  const box = { kind: "box", hidden: false, toggles: false } as const;
  return {
    width: context.width,
    height: context.height,
    marks: [...labelMarks, ...marks, ...front],
    points,
    legend: [
      { ...box, id: "up", label: labels.increase, color: up, marker: "M2.75 2.75H13.25V13.25H2.75Z" },
      { ...box, id: "down", label: labels.decrease, color: down },
    ],
    swatches: [
      { id: "up", key: "increase", label: labels.increase, color: up },
      { id: "down", key: "decrease", label: labels.decrease, color: down },
    ],
    patterns: [],
    table: {
      head: [
        options.xTitle ?? labels.category,
        labels.open,
        labels.high,
        labels.low,
        labels.close,
        ...(largest > 0 ? [labels.volume] : []),
      ],
      rows: data.map((one, i) => [
        names[i]!,
        write(one.open),
        write(one.high),
        write(one.low),
        write(one.close),
        ...(largest > 0 ? [isNumber(one.volume) ? writeVolume(one.volume) : "–"] : []),
      ]),
    },
  };
}
