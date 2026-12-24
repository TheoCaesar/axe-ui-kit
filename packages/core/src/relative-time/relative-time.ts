import { delay } from "../utils/timer";

/**
 * Headless RelativeTime: "5 minutes ago", which stays right while the page is open.
 *
 *   time.nexa-relative-time[datetime][title]    the title is the exact date and time
 *
 * The words come from the browser, in every language it knows.
 */

export const RELATIVE_TIME_STYLES = ["long", "short", "narrow"] as const;
/** "5 minutes ago", "5 min. ago" or "5m ago". */
export type RelativeTimeStyle = (typeof RELATIVE_TIME_STYLES)[number];
export type TimeInput = Date | number | string;

export interface RelativeTimeOptions {
  /** Such as "nl" or "en-GB". Default: the language of the browser. */
  locale?: string;
  format?: RelativeTimeStyle;
  /** After this many days it shows the date instead. */
  absoluteAfter?: number;
}
export const RELATIVE_TIME_CLASS = "nexa-relative-time";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const UNITS = [
  ["year", 365 * DAY],
  ["month", 30 * DAY],
  ["week", 7 * DAY],
  ["day", DAY],
  ["hour", HOUR],
  ["minute", MINUTE],
] as const;

export function toTime(value: TimeInput): number {
  return new Date(value).getTime();
}

export function getRelativeTime(
  value: TimeInput,
  now: TimeInput,
  { locale, format = "long", absoluteAfter }: RelativeTimeOptions = {},
): string {
  const time = toTime(value);
  const difference = time - toTime(now);
  if (Number.isNaN(difference)) return "";
  const distance = Math.abs(difference);
  if (absoluteAfter !== undefined && distance >= absoluteAfter * DAY)
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(time);
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: format });
  const unit = UNITS.find(([, size]) => distance >= size);
  // Seconds that count along only distract: under a minute it is "now".
  if (!unit) return relative.format(0, "second");
  return relative.format(Math.sign(difference) * Math.floor(distance / unit[1]), unit[0]);
}

/** The date and time in full, for the tooltip. */
export function getExactTime(value: TimeInput, locale?: string): string {
  const time = toTime(value);
  if (Number.isNaN(time)) return "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short" }).format(time);
}

/** For the `datetime` attribute. */
export function getMachineTime(value: TimeInput): string | undefined {
  const time = toTime(value);
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

/** Calls back whenever the words can change: every minute, and later every hour. Returns the cleanup. */
export function watchRelativeTime(value: TimeInput, onChange: () => void): () => void {
  let cancel = () => {};
  const plan = () => {
    const distance = Math.abs(toTime(value) - Date.now());
    if (Number.isNaN(distance)) return;
    cancel = delay(
      () => {
        onChange();
        plan();
      },
      distance < HOUR ? 15 * SECOND : 10 * MINUTE,
    );
  };
  plan();
  return () => cancel();
}
