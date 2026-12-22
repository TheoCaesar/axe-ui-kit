import { getInputClassName } from "../input/input";
import type { InputSize, InputVariant } from "../input/input";
import {
  fromCalendarDates,
  isCalendarDateDisabled,
  toCalendarDates,
  type CalendarMode,
  type CalendarOptions,
  type CalendarValue,
} from "../calendar/calendar";
import { formatDate, getToday, parseDate, type ISODate } from "../calendar/dates";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless DatePicker: a text field with a Calendar in a popover.
 *
 * Anatomy. The field looks like an Input, so it uses the Input's classes:
 *
 *   div.axe-input.axe-date-picker
 *     label.axe-input__label
 *     div.axe-input__control                  the visible box
 *       input.axe-input__native               one, or two for a period
 *       span.axe-date-picker__separator       "–" between them
 *       button.axe-select__clear              when clearable and there is a value
 *       button.axe-date-picker__toggle        opens the calendar
 *     div.axe-input__footer                   helper or error text
 *   div.axe-popover
 *     div.axe-date-picker__panel
 *       div.axe-date-picker__presets          optional: "Last 7 days", …
 *       div.axe-calendar
 *
 * Typing works in the order of the language. The text becomes the value on
 * Enter or when leaving the field; what isn't an allowed date is put back.
 */

export interface DatePickerOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
}

/** A ready-made choice next to the calendar. A function is called when it is chosen, for "today". */
export interface DatePreset {
  label: string;
  value: CalendarValue | (() => CalendarValue);
}

/** The texts of the field. Those of the calendar are in CalendarLabels. */
export interface DatePickerLabels {
  /** Button that opens the calendar, and the name of the popover. */
  open: string;
  clear: string;
  /** Added to the label of the two fields of a period. */
  start: string;
  end: string;
  presets: string;
  /** With mode "multiple": the dates that aren't named in the field. */
  more: (count: number) => string;
}

export const DATE_PICKER_LABELS: DatePickerLabels = {
  open: "Choose date",
  clear: "Clear",
  start: "Start date",
  end: "End date",
  presets: "Quick choices",
  more: (count) => `& ${count} more`,
};

export const DATE_PICKER_CLASS = "axe-date-picker";

export function getDatePickerClassName(
  options: DatePickerOptions & { mode?: CalendarMode; typeable?: boolean } = {},
): string {
  const { mode = "single", typeable = true } = options;
  return cx(
    getInputClassName(options),
    DATE_PICKER_CLASS,
    `${DATE_PICKER_CLASS}--${mode}`,
    !isDatePickerTypeable({ mode, typeable }) && `${DATE_PICKER_CLASS}--pick-only`,
  );
}

/** Several dates don't fit in a text field, so those can only be picked. */
export function isDatePickerTypeable(options: { mode?: CalendarMode; typeable?: boolean }): boolean {
  return options.typeable !== false && options.mode !== "multiple";
}

/** The text of each field: one, or two for a period. */
export function getDatePickerTexts(
  mode: CalendarMode | undefined,
  dates: ReadonlyArray<ISODate | null>,
  locale: string,
  format?: Intl.DateTimeFormatOptions,
  maxShown = 2,
  more = DATE_PICKER_LABELS.more,
): string[] {
  const texts = dates.map((date) => (date ? formatDate(date, locale, format) : ""));
  if (mode === "multiple") {
    const named = texts.slice(0, maxShown).join(", ");
    const hidden = texts.length - maxShown;
    return [hidden > 0 ? `${named} ${more(hidden)}`.trim() : named];
  }
  return mode === "range" ? [texts[0] ?? "", texts[1] ?? ""] : [texts[0] ?? ""];
}

export type DateTextResult =
  | { type: "ignore" }
  /** `dates` is the new choice. */
  | { type: "change"; dates: readonly ISODate[] }
  /** Half a period: remember it until the other field is filled in too. */
  | { type: "partial"; dates: [ISODate | null, ISODate | null] };

/**
 * What to do with typed text.
 *
 * @param fields what the fields hold now, null for empty ones
 * @param index  the field that was typed in
 */
export function commitDateText(
  text: string,
  index: number,
  fields: ReadonlyArray<ISODate | null>,
  options: CalendarOptions & { locale: string },
): DateTextResult {
  const isEmpty = text.trim() === "";
  const date = isEmpty ? null : parseDate(text, options.locale, options.today ?? getToday());
  if (!isEmpty && (date === null || isCalendarDateDisabled(date, options))) return { type: "ignore" };
  if (options.mode !== "range") return { type: "change", dates: date ? [date] : [] };

  const next: [ISODate | null, ISODate | null] = [fields[0] ?? null, fields[1] ?? null];
  next[index === 1 ? 1 : 0] = date;
  const [start, end] = next;
  if (start === null && end === null) return { type: "change", dates: [] };
  if (start === null || end === null) return { type: "partial", dates: next };
  // The period may be too short or too long.
  if (isCalendarDateDisabled(end, options, start)) return { type: "ignore" };
  return { type: "change", dates: [start, end].sort() };
}

/** Opens from the text field with ArrowDown (also with Alt), like a native select. */
export function opensDatePicker(event: { readonly key: string }, typeable: boolean): boolean {
  if (event.key === Keys.ArrowDown) return true;
  return !typeable && (event.key === Keys.Enter || event.key === Keys.Space);
}

/** The dates of a preset, or null when they can't be chosen. */
export function getPresetDates(preset: DatePreset, options: CalendarOptions = {}): readonly ISODate[] | null {
  const dates = toCalendarDates(typeof preset.value === "function" ? preset.value() : preset.value);
  if (options.mode === "range" && dates.length !== 2) return null;
  if (dates.length === 0) return null;
  const allowed = dates.every((date) => !isCalendarDateDisabled(date, options));
  const fits = options.mode !== "range" || !isCalendarDateDisabled(dates[1]!, options, dates[0]);
  return allowed && fits ? dates : null;
}

/** Is this preset what is chosen now? */
export function isPresetActive(
  preset: DatePreset,
  dates: readonly ISODate[],
  options: CalendarOptions = {},
): boolean {
  const own = getPresetDates(preset, options);
  return own !== null && JSON.stringify(own) === JSON.stringify(dates);
}

/** Values for hidden form fields. */
export function getDatePickerFormValues(
  mode: CalendarMode | undefined,
  dates: readonly ISODate[],
): { values: readonly ISODate[]; end: ISODate | null } {
  if (mode !== "range") return { values: dates, end: null };
  const range = fromCalendarDates("range", dates);
  return range && typeof range === "object" && "start" in range
    ? { values: [range.start], end: range.end }
    : { values: [], end: null };
}
