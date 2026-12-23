import type { DatePreset } from "../date-picker/date-picker";
import {
  addDays,
  addMonths,
  endOfMonth,
  getDateParts,
  getFirstDayOfWeek,
  getToday,
  createISODate,
  startOfMonth,
  startOfWeek,
  type ISODate,
} from "../calendar/dates";
import { CALENDAR_LOCALE } from "../calendar/calendar";
import { resolveOptions } from "../utils/resolve";

/**
 * DateRangePicker is a DatePicker with mode "range", set up for its usual job:
 * two months next to each other and a list of ready-made periods.
 */

export const DATE_RANGE_PRESETS = [
  "today",
  "yesterday",
  "last7Days",
  "last30Days",
  "thisWeek",
  "lastWeek",
  "thisMonth",
  "lastMonth",
  "thisYear",
  "next7Days",
  "next30Days",
] as const;

export type DateRangePresetName = (typeof DATE_RANGE_PRESETS)[number];

export const DATE_RANGE_PRESET_LABELS: Record<DateRangePresetName, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisWeek: "This week",
  lastWeek: "Last week",
  thisMonth: "This month",
  lastMonth: "Last month",
  thisYear: "This year",
  next7Days: "Next 7 days",
  next30Days: "Next 30 days",
};

/** What a DateRangePicker shows when you don't choose. */
export const DATE_RANGE_DEFAULT_PRESETS: readonly DateRangePresetName[] = [
  "today",
  "yesterday",
  "last7Days",
  "last30Days",
  "thisMonth",
  "lastMonth",
];

/** Fills in the names in a list of ready-made choices. Your own ones stay as they are. */
export function resolveDatePresets(
  presets: readonly (DatePreset | DateRangePresetName)[] = [],
  config: DateRangePresetConfig = {},
): DatePreset[] {
  return presets.flatMap((one) => (typeof one === "string" ? getDateRangePresets([one], config) : one));
}

export interface DateRangePresetConfig {
  /** Decides on which day a week starts. */
  locale?: string;
  firstDayOfWeek?: number;
  labels?: Partial<Record<DateRangePresetName, string>>;
  /** For tests, or for a fixed day. */
  today?: ISODate;
}

function getRange(
  name: DateRangePresetName,
  today: ISODate,
  firstDay: number,
): { start: ISODate; end: ISODate } {
  const month = startOfMonth(today);
  const week = startOfWeek(today, firstDay);
  switch (name) {
    case "today":
      return { start: today, end: today };
    case "yesterday":
      return { start: addDays(today, -1), end: addDays(today, -1) };
    // Today counts as one of them.
    case "last7Days":
      return { start: addDays(today, -6), end: today };
    case "last30Days":
      return { start: addDays(today, -29), end: today };
    case "next7Days":
      return { start: today, end: addDays(today, 6) };
    case "next30Days":
      return { start: today, end: addDays(today, 29) };
    case "thisWeek":
      return { start: week, end: addDays(week, 6) };
    case "lastWeek":
      return { start: addDays(week, -7), end: addDays(week, -1) };
    case "thisMonth":
      return { start: month, end: endOfMonth(today) };
    case "lastMonth": {
      const last = addMonths(month, -1);
      return { start: last, end: endOfMonth(last) };
    }
    case "thisYear": {
      const { year } = getDateParts(today);
      return { start: createISODate(year, 1, 1)!, end: createISODate(year, 12, 31)! };
    }
  }
}

/**
 * Ready-made periods for the `presets` of a date picker:
 * `getDateRangePresets(["last7Days", "thisMonth"])`. They are worked out when
 * somebody chooses one, so "today" is right after midnight too.
 */
export function getDateRangePresets(
  names: readonly DateRangePresetName[] = DATE_RANGE_DEFAULT_PRESETS,
  config: DateRangePresetConfig = {},
): DatePreset[] {
  const labels = resolveOptions(DATE_RANGE_PRESET_LABELS, config.labels);
  return names.map((name) => ({
    label: labels[name],
    value: () =>
      getRange(
        name,
        config.today ?? getToday(),
        config.firstDayOfWeek ?? getFirstDayOfWeek(config.locale ?? CALENDAR_LOCALE),
      ),
  }));
}
