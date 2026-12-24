import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";
import {
  addDays,
  addMonths,
  clampDate,
  endOfMonth,
  formatDate,
  getDaysBetween,
  getFirstDayOfWeek,
  getToday,
  getWeekNumber,
  isISODate,
  startOfMonth,
  startOfWeek,
  type ISODate,
} from "./dates";

/**
 * Headless Calendar: pick a day, several days or a period. DatePicker opens
 * one under a text field. Follows the grid of the APG date picker:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 *
 * Anatomy:
 *
 *   div.nexa-calendar                       role="group"
 *     div.nexa-calendar__header
 *       button.nexa-calendar__nav           previous
 *       button.nexa-calendar__title         "December 2026"; opens the months, then the years
 *       button.nexa-calendar__nav           next
 *     div.nexa-calendar__months
 *       table.nexa-calendar__grid           role="grid", one per month
 *         td.nexa-calendar__cell            role="gridcell", aria-selected; paints the period
 *           button.nexa-calendar__day
 *     div.nexa-calendar__periods            or: role="grid" with 12 months or 12 years
 *       button.nexa-calendar__period
 *     div.nexa-calendar__footer             "Today"
 *
 * Exactly one day is in the Tab order: the "focused" one. Arrow keys move it.
 *
 * All behaviour is in functions that take a state and return the next one, so
 * React and Angular only store the state and draw it.
 */

export const CALENDAR_MODES = ["single", "multiple", "range"] as const;
export const CALENDAR_SIZES = ["sm", "md", "lg"] as const;

export type CalendarMode = (typeof CALENDAR_MODES)[number];
export type CalendarSize = (typeof CALENDAR_SIZES)[number];
/** What is on screen: the days of a month, the months of a year, or 12 years. */
export type CalendarView = "days" | "months" | "years";

export interface DateRange {
  start: ISODate;
  end: ISODate;
}

/** Depends on the mode: a date, a list of dates, or a period. */
export type CalendarValue = ISODate | readonly ISODate[] | DateRange | null | undefined;

/** Every text except the names of days and months, which come from `locale`. */
export interface CalendarLabels {
  /** Name of the whole calendar. */
  calendar: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousYears: string;
  nextYears: string;
  chooseMonth: string;
  chooseYear: string;
  today: string;
  /** Heading above the week numbers. */
  week: string;
  weekNumber: (week: number) => string;
}

export const CALENDAR_LABELS: CalendarLabels = {
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  previousYears: "Previous 12 years",
  nextYears: "Next 12 years",
  chooseMonth: "choose another month",
  chooseYear: "choose another year",
  today: "Today",
  week: "Wk",
  weekNumber: (week) => `Week ${week}`,
};

export interface CalendarOptions {
  mode?: CalendarMode;
  size?: CalendarSize;
  /** First and last date that can be chosen. */
  min?: ISODate | null;
  max?: ISODate | null;
  /** Return true for days that can't be chosen, such as weekends. */
  isDateDisabled?: (date: ISODate) => boolean;
  /** Language and country for names and order, such as "nl-NL". */
  locale?: string;
  /** 0 = Sunday … 6 = Saturday. Default: what is usual for `locale`. */
  firstDayOfWeek?: number;
  /** Months next to each other. */
  numberOfMonths?: number;
  /** Fill the first and last week with days of the months around it. Default: with one month only. */
  showOutsideDays?: boolean;
  /** Always six weeks, so the height never changes. */
  fixedWeeks?: boolean;
  showWeekNumbers?: boolean;
  /** A button that goes to today, and in single mode chooses it. */
  showToday?: boolean;
  /** With mode "range": the shortest and longest period, in days. */
  minDays?: number;
  maxDays?: number;
  /** With mode "multiple": no more than this many. */
  maxSelected?: number;
  disabled?: boolean;
  /** Can be looked through, not changed. */
  readOnly?: boolean;
  /** A border around it, with some space. */
  bordered?: boolean;
  /** What counts as today. Default: the user's clock. */
  today?: ISODate;
}

type OptionalKeys = "min" | "max" | "isDateDisabled" | "minDays" | "maxDays" | "maxSelected";
export type ResolvedCalendarOptions = Required<Omit<CalendarOptions, OptionalKeys>> &
  Pick<CalendarOptions, OptionalKeys>;

export const CALENDAR_CLASS = "nexa-calendar";
export const CALENDAR_LOCALE = "en-US";
/** SVG path data (24×24, 2px stroke). */
export const CALENDAR_PREVIOUS_ICON_PATH = "m15 18-6-6 6-6";
export const CALENDAR_NEXT_ICON_PATH = "m9 18 6-6-6-6";
export const CALENDAR_ICON_PATH =
  "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z";

/** Months and years are shown twelve at a time, in rows of three. */
const PERIODS = 12;
const COLUMNS = 3;

export function resolveCalendarOptions(options: CalendarOptions = {}): ResolvedCalendarOptions {
  const locale = options.locale ?? CALENDAR_LOCALE;
  const numberOfMonths = Math.max(1, Math.trunc(options.numberOfMonths ?? 1));
  const defaults: ResolvedCalendarOptions = {
    mode: "single",
    size: "md",
    locale,
    firstDayOfWeek: options.firstDayOfWeek ?? getFirstDayOfWeek(locale),
    numberOfMonths,
    showOutsideDays: numberOfMonths === 1,
    fixedWeeks: false,
    showWeekNumbers: false,
    showToday: false,
    disabled: false,
    readOnly: false,
    bordered: false,
    today: options.today ?? getToday(),
  };
  return {
    ...resolveOptions<CalendarOptions>(defaults as Required<CalendarOptions>, options),
    numberOfMonths,
  };
}

export function getCalendarClassName(options: CalendarOptions = {}): string {
  return cx(
    CALENDAR_CLASS,
    `${CALENDAR_CLASS}--${options.size ?? "md"}`,
    options.bordered && `${CALENDAR_CLASS}--bordered`,
    options.disabled && `${CALENDAR_CLASS}--disabled`,
    options.readOnly && `${CALENDAR_CLASS}--readonly`,
  );
}

/** Inside, the choice is a sorted list; for a period it is [start, end]. Ignores what isn't a date. */
export function toCalendarDates(value: CalendarValue): readonly ISODate[] {
  if (value == null) return [];
  if (typeof value === "string") return isISODate(value) ? [value] : [];
  if ("start" in value) {
    const dates = [value.start, value.end];
    return dates.every(isISODate) ? dates.sort() : [];
  }
  return [...new Set(value.filter(isISODate))].sort();
}

/** Back from the list to the shape that belongs to the mode. */
export function fromCalendarDates(
  mode: CalendarMode | undefined,
  dates: readonly ISODate[],
): ISODate | ISODate[] | DateRange | null {
  if (mode === "multiple") return [...dates];
  if (mode !== "range") return dates[0] ?? null;
  return dates[0] !== undefined && dates[1] !== undefined ? { start: dates[0], end: dates[1] } : null;
}

export interface CalendarState {
  view: CalendarView;
  /** First day of the first month on screen. */
  month: ISODate;
  /** The day (or month, or year) in the Tab order. */
  focused: ISODate;
  /** Range: the chosen start while the end is still to come. */
  start: ISODate | null;
  /** Range: the day under the mouse, for showing the period before choosing it. */
  hovered: ISODate | null;
}

export function createCalendarState(
  dates: readonly ISODate[],
  options: CalendarOptions = {},
  defaultMonth?: ISODate,
): CalendarState {
  const o = resolveCalendarOptions(options);
  const first = dates[0] ?? (isISODate(defaultMonth) ? defaultMonth : o.today);
  const focused = clampDate(first, o.min, o.max);
  return { view: "days", month: startOfMonth(focused), focused, start: null, hovered: null };
}

const getMonthIndex = (month: ISODate, date: ISODate) => {
  const [y1, m1] = month.split("-").map(Number) as [number, number];
  const [y2, m2] = date.split("-").map(Number) as [number, number];
  return (y2 - y1) * 12 + m2 - m1;
};

/** Focuses a date and scrolls just far enough to have it on screen. */
export function showCalendarDate(
  state: CalendarState,
  date: ISODate,
  options: CalendarOptions = {},
): CalendarState {
  const o = resolveCalendarOptions(options);
  const focused = clampDate(date, o.min, o.max);
  const index = getMonthIndex(state.month, focused);
  let { month } = state;
  if (index < 0) month = startOfMonth(focused);
  else if (index >= o.numberOfMonths) month = addMonths(startOfMonth(focused), 1 - o.numberOfMonths);
  return { ...state, month, focused };
}

/** Months to jump with the arrow buttons. */
const STEPS: Record<CalendarView, number> = { days: 1, months: 12, years: 12 * PERIODS };

/** First year of the twelve that are shown together with `year`. */
const getFirstYear = (year: number) => Math.max(1, year - (year % PERIODS));

const toYearDate = (year: number) => `${String(year).padStart(4, "0")}-01-01`;

/** First and last date on screen. */
function getVisiblePeriod(state: CalendarState, o: ResolvedCalendarOptions): [ISODate, ISODate] {
  const year = Number(state.month.slice(0, 4));
  if (state.view === "days") return [state.month, endOfMonth(addMonths(state.month, o.numberOfMonths - 1))];
  if (state.view === "months")
    return [`${state.month.slice(0, 4)}-01-01`, `${state.month.slice(0, 4)}-12-31`];
  const first = getFirstYear(year);
  return [toYearDate(first), addDays(addMonths(toYearDate(first), 12 * PERIODS), -1)];
}

/** Is there anything to choose before (-1) or after (1) what is on screen? */
export function canNavigateCalendar(
  state: CalendarState,
  direction: -1 | 1,
  options: CalendarOptions = {},
): boolean {
  const o = resolveCalendarOptions(options);
  if (o.disabled) return false;
  const [first, last] = getVisiblePeriod(state, o);
  return direction === -1 ? first > (o.min ?? "0001-01-31") : last < (o.max ?? "9999-12-01");
}

/** The previous and next buttons. */
export function navigateCalendar(
  state: CalendarState,
  direction: -1 | 1,
  options: CalendarOptions = {},
): CalendarState {
  if (!canNavigateCalendar(state, direction, options)) return state;
  const o = resolveCalendarOptions(options);
  const months = STEPS[state.view] * direction;
  const month = addMonths(state.month, months);
  const next = { ...state, month, hovered: null };
  const [first, last] = getVisiblePeriod(next, o);
  // Take the focused day along, or Tab would have nowhere to go.
  const visible = state.focused >= first && state.focused <= last;
  const focused = visible ? state.focused : clampDate(addMonths(state.focused, months), o.min, o.max);
  return { ...next, focused };
}

/** The title: from days to months, from months to years. `index`: which of the months on screen. */
export function zoomOutCalendar(state: CalendarState, index = 0): CalendarState {
  if (state.view === "years") return state;
  if (state.view === "months") return { ...state, view: "years" };
  const month = addMonths(state.month, index);
  const focused = getMonthIndex(month, state.focused) === 0 ? state.focused : month;
  return { ...state, view: "months", month: startOfMonth(focused), focused };
}

/** Choosing a year shows its months; choosing a month shows its days. */
export function chooseCalendarPeriod(
  state: CalendarState,
  date: ISODate,
  options: CalendarOptions = {},
): CalendarState {
  const o = resolveCalendarOptions(options);
  if (isPeriodDisabled(date, state.view, o)) return state;
  const focused = clampDate(date, o.min, o.max);
  const view = state.view === "years" ? "months" : "days";
  return { ...state, view, focused, month: startOfMonth(focused) };
}

function isPeriodDisabled(date: ISODate, view: CalendarView, o: ResolvedCalendarOptions): boolean {
  const length = view === "years" ? 4 : 7;
  const period = date.slice(0, length);
  return (!!o.min && period < o.min.slice(0, length)) || (!!o.max && period > o.max.slice(0, length));
}

/** Can this day not be chosen? `start` is the start of the period being chosen. */
export function isCalendarDateDisabled(
  date: ISODate,
  options: CalendarOptions = {},
  start: ISODate | null = null,
): boolean {
  if (options.disabled) return true;
  if (options.min && date < options.min) return true;
  if (options.max && date > options.max) return true;
  if (options.isDateDisabled?.(date)) return true;
  if (options.mode !== "range" || start === null) return false;
  // Counting both ends: from Monday to Tuesday is two days.
  const days = Math.abs(getDaysBetween(start, date)) + 1;
  return (
    (options.minDays !== undefined && days < options.minDays) ||
    (options.maxDays !== undefined && days > options.maxDays)
  );
}

export interface CalendarChoice {
  state: CalendarState;
  /** The new choice; the same list when it didn't change. */
  dates: readonly ISODate[];
  /** Nothing more to choose: a date picker can close. */
  done: boolean;
}

/** Choosing a day. A period needs two: the first choice only remembers the start. */
export function chooseCalendarDate(
  state: CalendarState,
  dates: readonly ISODate[],
  date: ISODate,
  options: CalendarOptions = {},
): CalendarChoice {
  const { mode, readOnly, maxSelected } = options;
  const unchanged = { state, dates, done: false };
  if (readOnly || isCalendarDateDisabled(date, options, state.start)) return unchanged;
  const next = { ...showCalendarDate(state, date, options), hovered: null };

  if (mode === "multiple") {
    if (dates.includes(date)) return { state: next, dates: dates.filter((d) => d !== date), done: false };
    if (maxSelected !== undefined && dates.length >= maxSelected) return { ...unchanged, state: next };
    return { state: next, dates: [...dates, date].sort(), done: false };
  }
  if (mode === "range") {
    if (state.start === null) return { state: { ...next, start: date }, dates, done: false };
    return { state: { ...next, start: null }, dates: [state.start, date].sort(), done: true };
  }
  return { state: next, dates: dates[0] === date ? dates : [date], done: true };
}

/** The "Today" button. */
export function goToToday(
  state: CalendarState,
  dates: readonly ISODate[],
  options: CalendarOptions = {},
): CalendarChoice {
  const { today, mode } = resolveCalendarOptions(options);
  const shown = { ...showCalendarDate(state, today, options), view: "days" as const };
  return mode === "single"
    ? chooseCalendarDate(shown, dates, today, options)
    : { state: shown, dates, done: false };
}

export interface CalendarKeyEvent {
  readonly key: string;
  readonly shiftKey: boolean;
}

/**
 * Moves the focused day (month, year) with the keyboard. Null when the key
 * does nothing here. Enter and Space aren't here: they click the button.
 */
export function getCalendarKeyState(
  state: CalendarState,
  event: CalendarKeyEvent,
  options: CalendarOptions = {},
  rtl = false,
): CalendarState | null {
  const o = resolveCalendarOptions(options);
  const { key, shiftKey } = event;
  const { focused, view } = state;
  const forward = rtl ? -1 : 1;
  let target: ISODate;

  if (view === "days") {
    const weekStart = startOfWeek(focused, o.firstDayOfWeek);
    const page = shiftKey ? 12 : 1;
    if (key === Keys.ArrowLeft) target = addDays(focused, -forward);
    else if (key === Keys.ArrowRight) target = addDays(focused, forward);
    else if (key === Keys.ArrowUp) target = addDays(focused, -7);
    else if (key === Keys.ArrowDown) target = addDays(focused, 7);
    else if (key === Keys.Home) target = weekStart;
    else if (key === Keys.End) target = addDays(weekStart, 6);
    else if (key === "PageUp") target = addMonths(focused, -page);
    else if (key === "PageDown") target = addMonths(focused, page);
    else return null;
  } else {
    const unit = view === "months" ? 1 : 12;
    const position =
      view === "months" ? Number(focused.slice(5, 7)) - 1 : Number(focused.slice(0, 4)) % PERIODS;
    const column = position % COLUMNS;
    let steps: number;
    if (key === Keys.ArrowLeft) steps = -forward;
    else if (key === Keys.ArrowRight) steps = forward;
    else if (key === Keys.ArrowUp) steps = -COLUMNS;
    else if (key === Keys.ArrowDown) steps = COLUMNS;
    else if (key === Keys.Home) steps = -column;
    else if (key === Keys.End) steps = COLUMNS - 1 - column;
    else if (key === "PageUp") steps = -PERIODS;
    else if (key === "PageDown") steps = PERIODS;
    else return null;
    target = addMonths(focused, steps * unit);
  }
  const next = showCalendarDate(state, target, o);
  // In the other views `month` only says which year is on screen.
  return view === "days" ? next : { ...next, month: startOfMonth(next.focused) };
}

export interface CalendarDay {
  date: ISODate;
  /** The number in the grid. */
  text: string;
  /** Read by screen readers: "Tuesday, December 22, 2026". */
  label: string;
  /** Belongs to the month before or after. */
  outside: boolean;
  /** An outside day while those aren't shown: an empty cell. */
  hidden: boolean;
  today: boolean;
  disabled: boolean;
  selected: boolean;
  /** Inside the (coming) period, ends included. */
  inRange: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  /** The period isn't chosen yet, only shown. */
  preview: boolean;
  focused: boolean;
}

export interface CalendarWeek {
  number: number;
  /** "Week 52" */
  label: string;
  days: CalendarDay[];
}

export interface CalendarMonth {
  /** First day of the month. */
  month: ISODate;
  /** "December 2026" */
  title: string;
  weeks: CalendarWeek[];
}

const DAY_LABEL: Intl.DateTimeFormatOptions = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};
const MONTH_TITLE: Intl.DateTimeFormatOptions = { year: "numeric", month: "long" };

/** Everything needed to draw the days of the months on screen. */
export function getCalendarMonths(
  state: CalendarState,
  dates: readonly ISODate[],
  options: CalendarOptions = {},
  labels: Partial<CalendarLabels> = {},
): CalendarMonth[] {
  const o = resolveCalendarOptions(options);
  const weekLabel = labels.weekNumber ?? CALENDAR_LABELS.weekNumber;
  const numbers = new Intl.NumberFormat(o.locale, { useGrouping: false });
  const preview = o.mode === "range" && state.start !== null;
  let range: readonly (ISODate | undefined)[] = o.mode === "range" ? dates : [];
  if (preview) {
    // With the keyboard the focused day is where the period would end.
    const end = state.hovered ?? state.focused;
    const allowed = !isCalendarDateDisabled(end, o, state.start);
    range = [state.start!, allowed ? end : state.start!].sort();
  }
  const [rangeStart, rangeEnd] = range;

  const toDay = (date: ISODate, month: ISODate): CalendarDay => {
    const outside = date.slice(0, 7) !== month.slice(0, 7);
    const isStart = date === rangeStart;
    const isEnd = date === rangeEnd;
    return {
      date,
      text: numbers.format(Number(date.slice(8))),
      label: formatDate(date, o.locale, DAY_LABEL),
      outside,
      hidden: outside && !o.showOutsideDays,
      today: date === o.today,
      disabled: isCalendarDateDisabled(date, o, state.start),
      selected:
        o.mode === "range" ? (preview ? date === state.start : isStart || isEnd) : dates.includes(date),
      inRange: rangeStart !== undefined && rangeEnd !== undefined && date >= rangeStart && date <= rangeEnd,
      rangeStart: isStart,
      rangeEnd: isEnd,
      preview,
      focused: !outside && date === state.focused,
    };
  };

  return Array.from({ length: o.numberOfMonths }, (_, i) => {
    const month = addMonths(state.month, i);
    const first = startOfWeek(month, o.firstDayOfWeek);
    const days = getDaysBetween(first, endOfMonth(month)) + 1;
    const count = o.fixedWeeks ? 6 : Math.ceil(days / 7);
    return {
      month,
      title: formatDate(month, o.locale, MONTH_TITLE),
      weeks: Array.from({ length: count }, (_, w) => {
        const start = addDays(first, w * 7);
        const number = getWeekNumber(addDays(start, (4 - o.firstDayOfWeek + 7) % 7));
        return {
          number,
          label: weekLabel(number),
          days: Array.from({ length: 7 }, (_, d) => toDay(addDays(start, d), month)),
        };
      }),
    };
  });
}

/** The column headings, starting with the first day of the week. */
export function getCalendarWeekdays(options: CalendarOptions = {}): Array<{ short: string; long: string }> {
  const { locale, firstDayOfWeek } = resolveCalendarOptions(options);
  const first = startOfWeek("2026-06-15", firstDayOfWeek);
  const names = (weekday: "narrow" | "short" | "long") =>
    Array.from({ length: 7 }, (_, i) => formatDate(addDays(first, i), locale, { weekday }));
  const long = names("long");
  let short = names("short");
  // Arabic, for one, has no short names; those would run into each other.
  if (short.some((name) => name.length > 5)) short = names("narrow");
  return long.map((name, i) => ({ short: short[i]!, long: name }));
}

export interface CalendarPeriod {
  /** First day of the month or year. */
  date: ISODate;
  /** "Dec" or "2026" */
  text: string;
  /** "December 2026" */
  label: string;
  selected: boolean;
  /** This month or this year. */
  current: boolean;
  disabled: boolean;
  focused: boolean;
}

/** The twelve months or years, in rows of three. */
export function getCalendarPeriods(
  state: CalendarState,
  dates: readonly ISODate[],
  options: CalendarOptions = {},
): CalendarPeriod[][] {
  const o = resolveCalendarOptions(options);
  const months = state.view === "months";
  const length = months ? 7 : 4;
  const year = Number(state.month.slice(0, 4));
  const first = toYearDate(months ? year : getFirstYear(year));
  const same = (a: ISODate, b: ISODate) => a.slice(0, length) === b.slice(0, length);
  const items = Array.from({ length: PERIODS }, (_, i): CalendarPeriod => {
    const date = addMonths(first, months ? i : i * 12);
    const text = formatDate(date, o.locale, months ? { month: "short" } : { year: "numeric" });
    return {
      date,
      text,
      label: months ? formatDate(date, o.locale, MONTH_TITLE) : text,
      selected: dates.some((d) => same(d, date)),
      current: same(o.today, date),
      disabled: o.disabled || isPeriodDisabled(date, state.view, o),
      focused: same(state.focused, date),
    };
  });
  return Array.from({ length: PERIODS / COLUMNS }, (_, row) =>
    items.slice(row * COLUMNS, (row + 1) * COLUMNS),
  );
}

export interface CalendarTitle {
  text: string;
  /** What the button does, after the visible text. Null: it is only a heading. */
  action: string | null;
}

/** The titles between the arrows: one per month on screen, or the year(s). */
export function getCalendarTitles(
  state: CalendarState,
  options: CalendarOptions = {},
  labels: Partial<CalendarLabels> = {},
): CalendarTitle[] {
  const o = resolveCalendarOptions(options);
  const texts = resolveOptions(CALENDAR_LABELS, labels);
  const toYear = (date: ISODate) => formatDate(date, o.locale, { year: "numeric" });
  if (state.view === "days")
    return Array.from({ length: o.numberOfMonths }, (_, i) => ({
      text: formatDate(addMonths(state.month, i), o.locale, MONTH_TITLE),
      action: texts.chooseMonth,
    }));
  if (state.view === "months") return [{ text: toYear(state.month), action: texts.chooseYear }];
  const first = toYearDate(getFirstYear(Number(state.month.slice(0, 4))));
  const last = addMonths(first, 12 * (PERIODS - 1));
  return [{ text: `${toYear(first)} – ${toYear(last)}`, action: null }];
}

/** Names of the arrow buttons in the current view. */
export function getCalendarNavLabels(
  view: CalendarView,
  labels: Partial<CalendarLabels> = {},
): { previous: string; next: string } {
  const texts = resolveOptions(CALENDAR_LABELS, labels);
  if (view === "days") return { previous: texts.previousMonth, next: texts.nextMonth };
  if (view === "months") return { previous: texts.previousYear, next: texts.nextYear };
  return { previous: texts.previousYears, next: texts.nextYears };
}

/** Attributes for a day's table cell. It is the cell that is selected, the button only chooses. */
export function getCalendarCellAttributes(day: CalendarDay) {
  return {
    role: "gridcell" as const,
    "aria-selected": day.hidden ? undefined : day.selected ? ("true" as const) : ("false" as const),
    "data-in-range": day.inRange && !day.hidden ? "" : undefined,
    "data-range-start": day.rangeStart && !day.hidden ? "" : undefined,
    "data-range-end": day.rangeEnd && !day.hidden ? "" : undefined,
    "data-preview": day.preview && day.inRange ? "" : undefined,
  };
}

/** Attributes for a day's button, or for a month or year. */
export function getCalendarButtonAttributes(
  item: Pick<CalendarDay, "label" | "disabled" | "focused" | "selected"> & {
    today?: boolean;
    current?: boolean;
    outside?: boolean;
  },
) {
  return {
    type: "button" as const,
    tabIndex: item.focused ? (0 as const) : (-1 as const),
    "aria-label": item.label,
    // Not `disabled`: the arrow keys must be able to pass over it.
    "aria-disabled": item.disabled ? ("true" as const) : undefined,
    "aria-current": item.today || item.current ? ("date" as const) : undefined,
    "data-selected": item.selected ? "" : undefined,
    "data-outside": item.outside ? "" : undefined,
  };
}

/** Finds the element to focus after the keyboard moved the focused day. */
export const CALENDAR_FOCUSED_SELECTOR = `.${CALENDAR_CLASS}__months [tabindex="0"], .${CALENDAR_CLASS}__periods [tabindex="0"]`;
