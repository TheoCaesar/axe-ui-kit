import type { ChartNumberFormat, ChartXFormat } from "./types";

/** Rounds to 2 decimals, which is less than a screen can show. */
export const px = (value: number): number => Math.round(value * 100) / 100;

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** From a value in your data to a place in the drawing. */
export function linearScale(
  [d0, d1]: readonly [number, number],
  [r0, r1]: readonly [number, number],
): (value: number) => number {
  const span = d1 - d0;
  return (value) => (span === 0 ? (r0 + r1) / 2 : r0 + ((value - d0) / span) * (r1 - r0));
}

/** The round step (1, 2 or 5 times a power of ten) that gives about `count` steps. */
export function getNiceStep(span: number, count: number): number {
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const rest = raw / power;
  return power * (rest > 7.07 ? 10 : rest > 3.16 ? 5 : rest > 1.41 ? 2 : 1);
}

export interface ChartTicks {
  min: number;
  max: number;
  step: number;
  values: number[];
}

/** Round numbers for an axis. A side you fix yourself stays exactly as it is. */
export function getNiceTicks(
  low: number,
  high: number,
  count: number,
  fixed: { min?: number; max?: number } = {},
): ChartTicks {
  let min = fixed.min ?? low;
  let max = fixed.max ?? high;
  if (!(max > min)) {
    // All the same number, or limits the wrong way around.
    const room = Math.abs(min) || 1;
    if (fixed.max === undefined || fixed.min !== undefined) max = min + room;
    else min = max - room;
  }
  const step = getNiceStep(max - min, count);
  if (fixed.min === undefined) min = Math.floor(min / step + 1e-9) * step;
  if (fixed.max === undefined) max = Math.ceil(max / step - 1e-9) * step;
  const values: number[] = [];
  for (let i = Math.ceil(min / step - 1e-9); i * step <= max + step * 1e-9; i++) {
    values.push(Number((i * step).toPrecision(12)));
  }
  return { min, max, step, values };
}

const decimalsOf = (step: number) => Math.max(0, -Math.floor(Math.log10(step) + 1e-9));

/** How a value is written in the details, the labels and the table. */
export function getChartFormatter(
  format: ChartNumberFormat | undefined,
  locale?: string,
): (value: number) => string {
  if (typeof format === "function") return format;
  const formatter = new Intl.NumberFormat(locale, format ?? { maximumFractionDigits: 2 });
  return (value) => formatter.format(value);
}

/** How the numbers along an axis are written: short from 10,000 on, and all with the same decimals. */
export function getTickFormatter(
  ticks: ChartTicks,
  format: ChartNumberFormat | undefined,
  locale?: string,
): (value: number) => string {
  if (typeof format === "function") return format;
  const largest = Math.max(Math.abs(ticks.min), Math.abs(ticks.max));
  if (largest >= 10_000 && !format?.notation) {
    const short = new Intl.NumberFormat(locale, {
      ...format,
      notation: "compact",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return (value) => short.format(value);
  }
  // 0.25 as a percentage is 25%, so it needs two decimals less.
  const digits = clamp(decimalsOf(ticks.step) - (format?.style === "percent" ? 2 : 0), 0, 20);
  const formatter = new Intl.NumberFormat(locale, {
    ...format,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return (value) => formatter.format(value);
}

/**
 * About how wide a text is. The core can't measure, as it has no page. A chart
 * only has to know if something fits, so it guesses on the wide side.
 */
export function getTextWidth(text: string, size = 12): number {
  let width = 0;
  for (const char of text) {
    if (/[ .,:;'|!iljItf()[\]]/.test(char)) width += 0.32;
    else if (/[A-ZÀ-Þmw%@€£$]/.test(char)) width += 0.72;
    else if (char.charCodeAt(0) > 0x2e7f) width += 1.05;
    else width += 0.57;
  }
  return width * size;
}

/** Cuts a text that is too wide, with "…" at the end. */
export function fitText(text: string, width: number, size = 12): string {
  if (getTextWidth(text, size) <= width) return text;
  let short = text;
  while (short.length > 1 && getTextWidth(`${short}…`, size) > width) short = short.slice(0, -1);
  return `${short.trimEnd()}…`;
}

// ---------- Dates ----------

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * "2026-12-24", "2026-12-24T09:30" or a timestamp, as the time on the clock
 * there. Everything after this can calculate in UTC without shifting a day.
 */
export function parseChartDate(value: string | number): number {
  if (typeof value === "string" && DATE.test(value)) return Date.parse(value);
  const date = new Date(value);
  return date.getTime() - date.getTimezoneOffset() * MINUTE;
}

type Unit = "minute" | "hour" | "day" | "month" | "year";
const TIME_STEPS: [Unit, number, number][] = [
  ["minute", 1, MINUTE],
  ["minute", 5, 5 * MINUTE],
  ["minute", 15, 15 * MINUTE],
  ["minute", 30, 30 * MINUTE],
  ["hour", 1, HOUR],
  ["hour", 3, 3 * HOUR],
  ["hour", 6, 6 * HOUR],
  ["hour", 12, 12 * HOUR],
  ["day", 1, DAY],
  ["day", 2, 2 * DAY],
  ["day", 7, 7 * DAY],
  ["day", 14, 14 * DAY],
  ["month", 1, 30 * DAY],
  ["month", 3, 91 * DAY],
  ["month", 6, 182 * DAY],
  ["year", 1, 365 * DAY],
  ["year", 2, 730 * DAY],
  ["year", 5, 1826 * DAY],
  ["year", 10, 3652 * DAY],
];

/** Whole days, months or years between two times, at most `count` of them. */
export function getTimeTicks(min: number, max: number, count: number): { values: number[]; unit: Unit } {
  const wanted = (max - min) / Math.max(1, count);
  const [unit, size, length] = TIME_STEPS.find(([, , ms]) => ms >= wanted) ?? TIME_STEPS.at(-1)!;
  const values: number[] = [];
  if (unit === "month" || unit === "year") {
    const months = unit === "year" ? size * 12 : size;
    const first = new Date(min);
    let month = Math.floor((first.getUTCFullYear() * 12 + first.getUTCMonth()) / months) * months;
    for (; ; month += months) {
      const time = Date.UTC(Math.floor(month / 12), month % 12);
      if (time > max) break;
      if (time >= min) values.push(time);
    }
  } else {
    // Weeks begin on a Monday; 5 January 1970 was one.
    const origin = unit === "day" && size >= 7 ? 4 * DAY : 0;
    const start = Math.ceil((min - origin) / length) * length + origin;
    for (let time = start; time <= max; time += length) values.push(time);
  }
  return { values, unit };
}

const TICK_FORMATS: Record<Unit, Intl.DateTimeFormatOptions> = {
  minute: { hour: "numeric", minute: "2-digit" },
  hour: { hour: "numeric", minute: "2-digit" },
  day: { day: "numeric", month: "short" },
  month: { month: "short" },
  year: { year: "numeric" },
};

/** `time` is what parseChartDate gives. */
export function formatChartDate(time: number, options: Intl.DateTimeFormatOptions, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(time);
}

export function getTimeTickFormatter(
  unit: Unit,
  format: ChartXFormat | undefined,
  locale?: string,
): (time: number) => string {
  if (typeof format === "function") return format;
  return (time) => {
    // Not "Sept 26", which looks like a day. The year stands at January.
    const isNewYear = unit === "month" && new Date(time).getUTCMonth() === 0;
    return formatChartDate(time, format ?? (isNewYear ? TICK_FORMATS.year : TICK_FORMATS[unit]), locale);
  };
}

/** Writes an x value that stands for itself, such as the title of the details. */
export function formatXValue(
  value: string | number,
  format: ChartXFormat | undefined,
  locale: string | undefined,
  isTime: boolean,
): string {
  if (typeof format === "function") return format(value);
  if (format) return formatChartDate(parseChartDate(value), format, locale);
  if (!isTime) return typeof value === "number" ? new Intl.NumberFormat(locale).format(value) : value;
  const hasTime = typeof value === "number" || !DATE.test(value);
  return formatChartDate(
    parseChartDate(value),
    hasTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
    locale,
  );
}
