import { getInputClassName } from "../input/input";
import type { InputSize, InputVariant } from "../input/input";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless TimePicker: a text field for a time, with lists to pick it from.
 * A time is a text in 24 hours: "09:30", or "09:30:15" with seconds. So it has
 * no date and no time zone, and forms and servers understand it.
 *
 * Anatomy. The field looks like an Input, so it uses the Input's classes:
 *
 *   div.nexa-input.nexa-time-picker
 *     label.nexa-input__label
 *     div.nexa-input__control
 *       input.nexa-input__native
 *       button.nexa-date-picker__clear        shared with the DatePicker
 *       button.nexa-date-picker__toggle       opens the lists
 *     div.nexa-input__footer
 *   div.nexa-popover
 *     div.nexa-time-picker__columns
 *       div.nexa-time-picker__column          role="listbox": hours, minutes, seconds, AM and PM
 *         div.nexa-time-picker__option        role="option"
 *     div.nexa-time-picker__footer            "Now"
 */

/** "HH:mm" or "HH:mm:ss", always 24 hours. */
export type ISOTime = string;

export const TIME_PICKER_VIEWS = ["columns", "list"] as const;
export type TimePickerView = (typeof TIME_PICKER_VIEWS)[number];

export interface TimePickerOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
}

export interface TimeRules {
  /** First and last time that can be chosen. */
  min?: ISOTime | null;
  max?: ISOTime | null;
  /** Minutes between two choices. Default: 1 in columns, 30 in a list. */
  step?: number;
  showSeconds?: boolean;
  /** A list for hours and one for minutes, or one list with whole times. */
  view?: TimePickerView;
  /** 12 (with AM and PM) or 24. Default: what is usual for `locale`. */
  hourCycle?: 12 | 24;
  locale?: string;
  /** Return true for times that can't be chosen, such as a lunch break. */
  isTimeDisabled?: (time: ISOTime) => boolean;
}

export interface TimePickerLabels {
  /** Button that opens the lists, and the name of the popover. */
  open: string;
  clear: string;
  hours: string;
  minutes: string;
  seconds: string;
  period: string;
  times: string;
  now: string;
}

export const TIME_PICKER_LABELS: TimePickerLabels = {
  open: "Choose time",
  clear: "Clear",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
  period: "AM or PM",
  times: "Times",
  now: "Now",
};

export const TIME_PICKER_CLASS = "nexa-time-picker";
export const TIME_PICKER_LOCALE = "en-US";
export const TIME_PICKER_ICON_PATH = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2";

export function getTimePickerClassName(options: TimePickerOptions = {}): string {
  return cx(getInputClassName(options), TIME_PICKER_CLASS);
}

export interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function toISOTime(parts: TimeParts, showSeconds = false): ISOTime {
  const time = `${pad(parts.hour)}:${pad(parts.minute)}`;
  return showSeconds ? `${time}:${pad(parts.second)}` : time;
}

/** Null for anything that isn't "HH:mm" or "HH:mm:ss". */
export function getTimeParts(time: unknown): TimeParts | null {
  const match = typeof time === "string" ? /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time) : null;
  if (!match) return null;
  const [hour, minute, second] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  return hour < 24 && minute < 60 && second < 60 ? { hour, minute, second } : null;
}

const toSeconds = (parts: TimeParts) => parts.hour * 3600 + parts.minute * 60 + parts.second;

/** Does this language use AM and PM? */
export function getHourCycle(rules: TimeRules = {}): 12 | 24 {
  if (rules.hourCycle) return rules.hourCycle;
  const { hour12 } = new Intl.DateTimeFormat(rules.locale ?? TIME_PICKER_LOCALE, {
    hour: "numeric",
  }).resolvedOptions();
  return hour12 ? 12 : 24;
}

function toDate({ hour, minute, second }: TimeParts): Date {
  // UTC on both sides, so summer time can't change the hour.
  return new Date(Date.UTC(2000, 0, 1, hour, minute, second));
}

export function formatTime(time: ISOTime | null | undefined, rules: TimeRules = {}): string {
  const parts = getTimeParts(time);
  if (!parts) return "";
  const twelve = getHourCycle(rules) === 12;
  return (
    new Intl.DateTimeFormat(rules.locale ?? TIME_PICKER_LOCALE, {
      hour: twelve ? "numeric" : "2-digit",
      minute: "2-digit",
      ...(rules.showSeconds && { second: "2-digit" }),
      hourCycle: twelve ? "h12" : "h23",
      timeZone: "UTC",
    })
      .format(toDate(parts))
      // Some browsers put a special narrow space before "AM", which nobody can type.
      .replace(/[\u202f\u00a0]/g, " ")
  );
}

/** The words for before and after noon in a language: ["AM", "PM"]. */
export function getDayPeriods(locale = TIME_PICKER_LOCALE): [am: string, pm: string] {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12", timeZone: "UTC" });
  const find = (hour: number, fallback: string) =>
    format.formatToParts(toDate({ hour, minute: 0, second: 0 })).find((part) => part.type === "dayPeriod")
      ?.value ?? fallback;
  return [find(9, "AM"), find(21, "PM")];
}

/** Example of how to type a time: "hh:mm AM" or "hh:mm". */
export function getTimePlaceholder(rules: TimeRules = {}): string {
  const digits = rules.showSeconds ? "hh:mm:ss" : "hh:mm";
  return getHourCycle(rules) === 12 ? `${digits} ${getDayPeriods(rules.locale)[0]}` : digits;
}

/**
 * Reads what somebody typed: "9", "930", "9:30", "9.30 pm", "21h30". Without AM
 * or PM the hours are taken as they are. Null when it isn't a time.
 */
export function parseTime(text: string, rules: TimeRules = {}): ISOTime | null {
  const plain = text
    .trim()
    .toLowerCase()
    .replace(/[\u202f\u00a0]/g, " ");
  const [am, pm] = getDayPeriods(rules.locale).map((word) =>
    word.toLowerCase().replace(/[\u202f\u00a0]/g, " "),
  );
  const isPm = plain.includes(pm!) || /\d\s*p\.?\s*(m\.?)?$/.test(plain);
  const isAm = !isPm && (plain.includes(am!) || /\d\s*a\.?\s*(m\.?)?$/.test(plain));

  let numbers = plain.match(/\d+/g) ?? [];
  if (numbers.length === 1 && numbers[0]!.length > 2) {
    // "930" and "0930" are 9:30.
    const digits = numbers[0]!.padStart(numbers[0]!.length + (numbers[0]!.length % 2), "0");
    numbers = digits.match(/\d\d/g) ?? [];
  }
  if (numbers.length === 0 || numbers.length > 3 || numbers.some((part) => part.length > 2)) return null;
  const [typedHour = 0, minute = 0, second = 0] = numbers.map(Number);
  let hour = typedHour;
  if (isPm || isAm) {
    if (hour > 12) {
      // "21:30 pm" is clear enough; "21:30 am" isn't.
      if (isAm) return null;
    } else hour = (hour % 12) + (isPm ? 12 : 0);
  }
  if (hour > 23 || minute > 59 || second > 59) return null;
  return toISOTime({ hour, minute, second }, rules.showSeconds);
}

export function isTimeAllowed(time: ISOTime, rules: TimeRules = {}): boolean {
  const parts = getTimeParts(time);
  if (!parts) return false;
  const min = getTimeParts(rules.min);
  const max = getTimeParts(rules.max);
  const at = toSeconds(parts);
  if (min && max && toSeconds(min) > toSeconds(max)) {
    // From 22:00 to 06:00: over midnight.
    if (at < toSeconds(min) && at > toSeconds(max)) return false;
  } else if ((min && at < toSeconds(min)) || (max && at > toSeconds(max))) return false;
  return !rules.isTimeDisabled?.(time);
}

/** What to do with typed text. `ignore`: not a time that is allowed, so show the old one again. */
export function commitTimeText(
  text: string,
  rules: TimeRules = {},
): { ignore: true } | { ignore: false; value: ISOTime | null } {
  if (text.trim() === "") return { ignore: false, value: null };
  const value = parseTime(text, rules);
  return value !== null && isTimeAllowed(value, rules) ? { ignore: false, value } : { ignore: true };
}

/** The time right now, rounded down to a choice. */
export function getCurrentTime(rules: TimeRules = {}, now = new Date()): ISOTime {
  const step = getStep(rules);
  const total = now.getHours() * 60 + now.getMinutes();
  const minutes = total - (total % step);
  const second = rules.showSeconds ? now.getSeconds() : 0;
  return toISOTime({ hour: Math.floor(minutes / 60), minute: minutes % 60, second }, rules.showSeconds);
}

function getStep(rules: TimeRules): number {
  const step = Math.floor(rules.step ?? (rules.view === "list" ? 30 : 1));
  return step > 0 ? step : 1;
}

export type TimeUnit = "hours" | "minutes" | "seconds" | "period" | "times";

export interface TimeOption {
  /** The whole time you get by choosing this. */
  time: ISOTime;
  text: string;
  selected: boolean;
  disabled: boolean;
}

export interface TimeColumn {
  unit: TimeUnit;
  label: string;
  options: TimeOption[];
}

/** The lists to draw, with the time each choice leads to. */
export function getTimeColumns(
  value: ISOTime | null | undefined,
  rules: TimeRules = {},
  labels: Partial<TimePickerLabels> = {},
): TimeColumn[] {
  const texts = resolveOptions(TIME_PICKER_LABELS, labels);
  const chosen = getTimeParts(value);
  const step = getStep(rules);
  const { showSeconds = false, view = "columns" } = rules;

  if (view === "list") {
    const options: TimeOption[] = [];
    for (let minutes = 0; minutes < 24 * 60; minutes += step) {
      const time = toISOTime(
        { hour: Math.floor(minutes / 60), minute: minutes % 60, second: 0 },
        showSeconds,
      );
      // A list only has what can be chosen; empty hours would only be in the way.
      const inRange = isTimeAllowed(time, { min: rules.min, max: rules.max });
      if (!inRange) continue;
      const disabled = !!rules.isTimeDisabled?.(time);
      options.push({ time, text: formatTime(time, rules), selected: time === value, disabled });
    }
    return [{ unit: "times", label: texts.times, options }];
  }

  const twelve = getHourCycle(rules) === 12;
  const current = chosen ?? { hour: 0, minute: 0, second: 0 };
  const afternoon = current.hour >= 12;
  const minuteChoices = range(Math.ceil(60 / step), step);
  /** An hour is off only when none of its minutes can be chosen. Then the first one that can is used. */
  const best = (
    parts: TimeParts,
    vary: "hour" | "minute" | "second",
  ): { time: ISOTime; disabled: boolean } => {
    const time = toISOTime(parts, showSeconds);
    if (isTimeAllowed(time, rules)) return { time, disabled: false };
    const minutes = vary === "hour" ? minuteChoices : [parts.minute];
    const seconds = showSeconds && vary !== "second" ? range(60) : [parts.second];
    for (const minute of minutes)
      for (const second of seconds) {
        const other = toISOTime({ hour: parts.hour, minute, second }, showSeconds);
        if (isTimeAllowed(other, rules)) return { time: other, disabled: false };
      }
    return { time, disabled: true };
  };

  const columns: TimeColumn[] = [
    {
      unit: "hours",
      label: texts.hours,
      options: range(twelve ? 12 : 24).map((index) => {
        const hour = twelve ? index + (afternoon ? 12 : 0) : index;
        return {
          ...best({ ...current, hour }, "hour"),
          text: twelve ? String(index === 0 ? 12 : index) : pad(hour),
          selected: chosen?.hour === hour,
        };
      }),
    },
    {
      unit: "minutes",
      label: texts.minutes,
      options: minuteChoices.map((minute) => ({
        ...best({ ...current, minute }, "minute"),
        text: pad(minute),
        selected: chosen?.minute === minute,
      })),
    },
  ];
  if (showSeconds) {
    columns.push({
      unit: "seconds",
      label: texts.seconds,
      options: range(60).map((second) => ({
        ...best({ ...current, second }, "second"),
        text: pad(second),
        selected: chosen?.second === second,
      })),
    });
  }
  if (twelve) {
    columns.push({
      unit: "period",
      label: texts.period,
      options: getDayPeriods(rules.locale).map((text, index) => {
        const hour = (current.hour % 12) + index * 12;
        // Any allowed hour in this half of the day will do.
        const hours = [hour, ...range(12, 1, index * 12)];
        const found = hours.map((h) => best({ ...current, hour: h }, "hour")).find((one) => !one.disabled);
        return {
          time: found?.time ?? toISOTime({ ...current, hour }, showSeconds),
          disabled: !found,
          text,
          selected: chosen !== null && afternoon === (index === 1),
        };
      }),
    });
  }
  return columns;
}

/** Which option to show when a list opens: the chosen one, or in a list of whole times the next one from now. */
export function getTimeScrollIndex(column: TimeColumn, now?: Date): number {
  const selected = column.options.findIndex((option) => option.selected);
  if (selected !== -1 || column.unit !== "times") return selected;
  const time = getCurrentTime({ showSeconds: true }, now);
  return column.options.findIndex((option) => option.time >= time);
}

function range(count: number, step = 1, from = 0): number[] {
  return Array.from({ length: count }, (_, index) => from + index * step);
}

export type TimeColumnKeyAction =
  { type: "choose"; index: number } | { type: "column"; direction: 1 | -1 } | { type: "done" };

/** What a key does in a list. Up and down choose right away, like in a native select. */
export function getTimeColumnKeyAction(
  key: string,
  options: readonly TimeOption[],
  rtl = false,
): TimeColumnKeyAction | null {
  if (key === Keys.Enter || key === Keys.Space) return { type: "done" };
  if (key === Keys.ArrowRight) return { type: "column", direction: rtl ? -1 : 1 };
  if (key === Keys.ArrowLeft) return { type: "column", direction: rtl ? 1 : -1 };

  const selected = options.findIndex((option) => option.selected);
  const count = options.length;
  const find = (start: number, direction: 1 | -1, loop: boolean): TimeColumnKeyAction | null => {
    for (let i = 0, at = start; i < count; i++, at += direction) {
      if (!loop && (at < 0 || at >= count)) return null;
      const index = (at + count) % count;
      if (!options[index]!.disabled) return { type: "choose", index };
    }
    return null;
  };
  if (key === Keys.ArrowDown) return find(selected + 1, 1, true);
  if (key === Keys.ArrowUp) return find(selected === -1 ? count - 1 : selected - 1, -1, true);
  if (key === Keys.Home) return find(0, 1, false);
  if (key === Keys.End) return find(count - 1, -1, false);
  if (key === "PageDown") return find(Math.min(count - 1, selected + 10), -1, false);
  if (key === "PageUp") return find(Math.max(0, selected - 10), 1, false);
  return null;
}

/** Puts the chosen option in the middle of its list. (scrollIntoView would also scroll the page.) */
export function centerTimeOption(
  list: { scrollTop: number; readonly clientHeight: number },
  option: { readonly offsetTop: number; readonly offsetHeight: number } | null | undefined,
): void {
  if (option) list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
}
