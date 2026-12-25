import { cx } from "../utils/cx";

export const SPARKLINE_VARIANTS = ["line", "area", "bars"] as const;
export type SparklineVariant = (typeof SPARKLINE_VARIANTS)[number];
export const SPARKLINE_COLORS = [
  "trend",
  "primary",
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
/** "trend": green when it went up, red when it went down. Or any CSS colour. */
export type SparklineColor = (typeof SPARKLINE_COLORS)[number] | (string & {});

export interface SparklineOptions {
  variant?: SparklineVariant;
  color?: SparklineColor;
  /** "down" for costs, where less is better. Only for the colour "trend". */
  goodWhen?: "up" | "down";
  /** A dot at the last value. */
  dot?: boolean;
  /** A dashed line, such as the price at the start of the day. */
  baseline?: number;
}
export const SPARKLINE_CLASS = "nexa-sparkline";
/** The drawing is 100 wide and 32 high, and stretches. The lines keep their thickness. */
export const SPARKLINE_VIEW_BOX = "0 0 100 32";

const f = (value: number) => Number(value.toFixed(2));

export interface SparklineView {
  className: string;
  color: string;
  line: string;
  area: string;
  bars: { x: number; y: number; width: number; height: number; negative: boolean }[];
  /** A line without a length: with round ends it is a dot. */
  dot: string;
  baseline: string;
  trend: "up" | "down" | "flat";
}
export function getSparkline(data: readonly number[], options: SparklineOptions = {}): SparklineView {
  const { variant = "line", color = "trend", goodWhen = "up", dot, baseline } = options;
  const [first = 0, last = 0] = [data[0], data.at(-1)];
  const trend = last > first ? "up" : last < first ? "down" : "flat";
  const named =
    color === "trend" ? (trend === "flat" ? "neutral" : trend === goodWhen ? "success" : "danger") : color;
  const bars = variant === "bars";
  const all = [...data, ...(baseline === undefined ? [] : [baseline]), ...(bars ? [0] : [])];
  const [min, max] = [Math.min(...all), Math.max(...all)];
  const pad = bars ? 0 : 3;
  const y = (value: number) => (max === min ? 16 : 32 - pad - ((value - min) / (max - min)) * (32 - 2 * pad));
  // A little room for the dot at the end.
  const right = dot && !bars ? 97 : 100;
  const x = (i: number) => (data.length < 2 ? right / 2 : (i / (data.length - 1)) * right);
  const points = data.map((value, i) => `${f(x(i))} ${f(y(value))}`);
  // One value is a flat line.
  if (points.length === 1) points.splice(0, 1, `0 ${f(y(first))}`, `${right} ${f(y(first))}`);
  const line = points.length && !bars ? `M${points.join("L")}` : "";
  const step = 100 / Math.max(1, data.length);
  return {
    className: cx(SPARKLINE_CLASS, `${SPARKLINE_CLASS}--${variant}`),
    color:
      named === "neutral"
        ? "var(--nexa-color-text-muted)"
        : /^(primary|accent|success|warning|danger|info)$/.test(named)
          ? `var(--nexa-color-${named})`
          : named,
    line,
    area: line && variant === "area" ? `${line}L${right} 32L0 32z` : "",
    bars: bars
      ? data.map((value, i) => ({
          x: f(i * step + step * 0.12),
          y: f(Math.min(y(value), y(0))),
          width: f(step * 0.76),
          height: f(Math.max(1, Math.abs(y(value) - y(0)))),
          negative: value < 0,
        }))
      : [],
    dot: dot && line ? `M${points.at(-1)}h0.01` : "",
    baseline: baseline === undefined ? "" : `M0 ${f(y(baseline))}H100`,
    trend,
  };
}
/** "From 10 to 14, lowest 9, highest 15." For screen readers. */
export function getSparklineText(
  data: readonly number[],
  format: (value: number) => string = String,
  template: (first: string, last: string, low: string, high: string) => string = (a, b, low, high) =>
    `From ${a} to ${b}, lowest ${low}, highest ${high}`,
): string {
  if (data.length === 0) return "";
  return template(
    format(data[0]!),
    format(data.at(-1)!),
    format(Math.min(...data)),
    format(Math.max(...data)),
  );
}

// ---------- Ticker ----------

export interface RateTickerItem {
  id: string;
  /** Such as "EUR/USD" or "NEXA". */
  label: string;
  value: number;
  /** In percent since the last close. */
  change?: number;
  /** ISO code, for the price of a stock. Leave it out for a rate. */
  currency?: string;
  /** Decimals. Default: 2 for a price, 4 for a rate. */
  digits?: number;
  /** Small line behind it. */
  history?: readonly number[];
}
export const RATE_TICKER_VARIANTS = ["scroll", "row", "grid"] as const;
/** "scroll" moves by itself. "row" is one line you scroll yourself, "grid" shows everything at once. */
export type RateTickerVariant = (typeof RATE_TICKER_VARIANTS)[number];
export interface RateTickerLabels {
  title: string;
  pause: string;
  play: string;
  up: string;
  down: string;
}
export const RATE_TICKER_LABELS: RateTickerLabels = {
  title: "Rates",
  pause: "Pause",
  play: "Play",
  up: "Up",
  down: "Down",
};
export const PAUSE_ICON_PATH = "M8 5v14M16 5v14";
export const PLAY_ICON_PATH = "M7 4l13 8-13 8z";
export function getRateTickerItem(
  item: RateTickerItem,
  locale?: string,
  labels: Partial<RateTickerLabels> = {},
) {
  const texts = { ...RATE_TICKER_LABELS, ...labels };
  const digits = item.digits ?? (item.currency ? 2 : 4);
  const { change } = item;
  const trend = !change ? "flat" : change > 0 ? "up" : "down";
  const percent = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 100);
  return {
    trend: trend as "up" | "down" | "flat",
    value: item.currency
      ? formatPrice(item.value, item.currency, digits, locale)
      : new Intl.NumberFormat(locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(item.value),
    change: change === undefined ? "" : percent(Math.abs(change)),
    arrow: trend === "up" ? "▲" : trend === "down" ? "▼" : "",
    direction: trend === "up" ? texts.up : trend === "down" ? texts.down : "",
  };
}
const formatPrice = (value: number, currency: string, digits: number, locale?: string) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
