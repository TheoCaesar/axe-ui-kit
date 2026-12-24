import { formatTime, toISOTime, type ISOTime } from "../time-picker/time-picker";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";
import { delay } from "../utils/timer";
import type { EventCalendarSpot } from "./attach";
import {
  addDays,
  addMonths,
  endOfMonth,
  formatDate,
  fromISODate,
  getDaysBetween,
  getFirstDayOfWeek,
  getWeekNumber,
  getWeekday,
  isISODate,
  startOfMonth,
  startOfWeek,
  toISODate,
  type ISODate,
} from "../calendar/dates";

/**
 * Headless EventCalendar: appointments in a month, a week, a day or a list.
 *
 * Anatomy:
 *
 *   section.nexa-event-calendar
 *     div.nexa-event-calendar__header       title, previous/today/next, views, "Add event"
 *     table.nexa-event-calendar__month      month: a row per week, a cell per day
 *       button.nexa-event-calendar__day     the number; opens the day
 *       button.nexa-event-calendar__event   placed with --lane and --span
 *       button.nexa-event-calendar__more    "2 more"
 *     div.nexa-event-calendar__time         week and day: scrolls
 *       div.nexa-event-calendar__heads      names of the days, and what lasts all day
 *       div.nexa-event-calendar__columns    the hours, with an element per day
 *     ul.nexa-event-calendar__agenda        list
 *
 * Keyboard: the days are one Tab stop, and the arrow keys go to another day.
 * From a day, Tab goes on to the events of that day only, so nobody has to go
 * through a whole month of them. An event that can be dragged is picked up with
 * the space bar, moved with the arrow keys, and dropped with the space bar.
 *
 * Times are strings on the clock ("2026-12-23T09:00") without a time zone, for
 * the same reason as in dates.ts. Your app turns them into the user's own time.
 */

export const EVENT_CALENDAR_VIEWS = ["month", "week", "day", "agenda"] as const;
export const EVENT_CALENDAR_COLORS = [
  "primary",
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;

export type EventCalendarView = (typeof EVENT_CALENDAR_VIEWS)[number];
export type EventCalendarColor = (typeof EVENT_CALENDAR_COLORS)[number];
/** "2026-12-23T09:00", or "2026-12-23" for a whole day. */
export type ISODateTime = string;

export interface CalendarEventInput {
  /** Identifies the event. */
  value: string;
  title: string;
  /** "2026-12-23T09:00". Without a time it lasts all day. */
  start: ISODateTime;
  /** Default: an hour later. For whole days: the last day. */
  end?: ISODateTime;
  color?: EventCalendarColor;
  /** Shown in the day and list views, such as a place. */
  description?: string;
  /** Can't be dragged, when the others can. */
  locked?: boolean;
}

export interface EventCalendarOptions {
  /** Saturday and Sunday. */
  showWeekends?: boolean;
  /** The number of the week, in the month view. */
  showWeekNumbers?: boolean;
  /** Events per day in the month view. The others are behind "2 more". */
  maxPerDay?: number;
  /** The hours in the week and day views, 0 to 24. */
  startHour?: number;
  endHour?: number;
  /** 0 = Sunday, 1 = Monday. Default: what is usual for `locale`. */
  firstDayOfWeek?: number;
  /** 12 (with AM and PM) or 24. Default: what is usual for `locale`. */
  hourCycle?: 12 | 24;
  locale?: string;
}

type OptionalKeys = "firstDayOfWeek" | "hourCycle";
export type ResolvedEventCalendarOptions = Required<Omit<EventCalendarOptions, OptionalKeys>> & {
  firstDayOfWeek: number;
  hourCycle?: 12 | 24;
};

export const EVENT_CALENDAR_DEFAULTS: Required<Omit<EventCalendarOptions, OptionalKeys>> = {
  showWeekends: true,
  showWeekNumbers: false,
  maxPerDay: 3,
  startHour: 0,
  endHour: 24,
  locale: "en-US",
};

export interface EventCalendarLabels {
  today: string;
  previous: Record<EventCalendarView, string>;
  next: Record<EventCalendarView, string>;
  /** Name of the buttons for month, week, day and list. */
  view: string;
  views: Record<EventCalendarView, string>;
  add: string;
  allDay: string;
  week: string;
  more: (count: number) => string;
  /** Read after the name of a day. */
  events: (count: number) => string;
  /** In the list, when nothing happens in the whole month. */
  empty: string;
  /** For screen readers: how the keyboard works. */
  instructions: string;
  /** For screen readers, on an event that can be dragged. */
  dragInstructions: string;
  /** Said while an event is dragged. `event` is its name with the day and time. */
  picked: (event: string) => string;
  moved: (event: string) => string;
  dropped: (event: string) => string;
  cancelled: (event: string) => string;
}

export const EVENT_CALENDAR_LABELS: EventCalendarLabels = {
  today: "Today",
  previous: {
    month: "Previous month",
    week: "Previous week",
    day: "Previous day",
    agenda: "Previous month",
  },
  next: { month: "Next month", week: "Next week", day: "Next day", agenda: "Next month" },
  view: "View",
  views: { month: "Month", week: "Week", day: "Day", agenda: "List" },
  add: "Add event",
  allDay: "All day",
  week: "Week",
  more: (count) => `${count} more`,
  events: (count) => (count === 1 ? "1 event" : `${count || "no"} events`),
  empty: "No events this month",
  instructions: "Use the arrow keys to go to another day, and Tab to go to the events of that day.",
  dragInstructions:
    "Press the space bar to pick up, the arrow keys to move, the space bar again to drop, or Escape to cancel.",
  picked: (event) => `Picked up ${event}.`,
  moved: (event) => `${event}.`,
  dropped: (event) => `Dropped. ${event}.`,
  cancelled: (event) => `Cancelled. ${event}.`,
};

export const EVENT_CALENDAR_CLASS = "nexa-event-calendar";
export const EVENT_CALENDAR_ADD_ICON_PATH = "M12 5v14M5 12h14";

export function resolveEventCalendarOptions(
  options: EventCalendarOptions = {},
): ResolvedEventCalendarOptions {
  const { firstDayOfWeek, hourCycle, ...rest } = options;
  const o = resolveOptions(EVENT_CALENDAR_DEFAULTS, rest);
  const startHour = Math.min(23, Math.max(0, Math.floor(o.startHour)));
  return {
    ...o,
    startHour,
    endHour: Math.min(24, Math.max(startHour + 1, Math.ceil(o.endHour))),
    firstDayOfWeek: firstDayOfWeek ?? getFirstDayOfWeek(o.locale),
    hourCycle,
  };
}

export function getEventCalendarClassName(view: EventCalendarView): string {
  return cx(EVENT_CALENDAR_CLASS, `${EVENT_CALENDAR_CLASS}--${view}`);
}

export function getCalendarEventClassName(event: CalendarEventInput): string {
  return cx(`${EVENT_CALENDAR_CLASS}__event`, `${EVENT_CALENDAR_CLASS}__event--${event.color ?? "primary"}`);
}

/* ---------- Time ---------- */

const DAY = 1440;
const HOUR = 60;

interface Span {
  event: CalendarEventInput;
  allDay: boolean;
  /** Days it touches, and the minutes of the day. */
  startDay: ISODate;
  startMinute: number;
  endDay: ISODate;
  /** Up to 1440: midnight belongs to the day before. */
  endMinute: number;
}

function read(value: string | undefined): { day: ISODate; minute: number | null } | null {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/.exec(value ?? "");
  if (!match || !isISODate(match[1])) return null;
  const minute = match[2] === undefined ? null : Number(match[2]) * HOUR + Number(match[3]);
  return minute !== null && minute >= DAY ? null : { day: match[1], minute };
}

const toClock = (minute: number): ISOTime =>
  toISOTime({ hour: Math.floor(minute / HOUR) % 24, minute: minute % HOUR, second: 0 });

/** Null for an event whose start can't be read. */
function toSpan(event: CalendarEventInput): Span | null {
  const start = read(event.start);
  if (!start) return null;
  const end = read(event.end);
  if (start.minute === null) {
    const endDay = end && end.day > start.day ? end.day : start.day;
    return { event, allDay: true, startDay: start.day, startMinute: 0, endDay, endMinute: DAY };
  }
  let length = HOUR;
  if (end) {
    const asked = getDaysBetween(start.day, end.day) * DAY + (end.minute ?? DAY) - start.minute;
    if (asked > 0) length = asked;
  }
  const last = start.minute + length;
  const days = Math.ceil(last / DAY) - 1;
  return {
    event,
    allDay: false,
    startDay: start.day,
    startMinute: start.minute,
    endDay: addDays(start.day, days),
    endMinute: last - days * DAY,
  };
}

const toSpans = (events: readonly CalendarEventInput[]) => events.flatMap((event) => toSpan(event) ?? []);

const isOn = (span: Span, day: ISODate) => span.startDay <= day && span.endDay >= day;

/** The first is on top: what starts first, then what lasts longest. */
function compare(a: Span, b: Span): number {
  return (
    a.startDay.localeCompare(b.startDay) ||
    Number(b.endDay > b.startDay) - Number(a.endDay > a.startDay) ||
    Number(b.allDay) - Number(a.allDay) ||
    a.startMinute - b.startMinute ||
    getDaysBetween(b.startDay, b.endDay) * DAY +
      b.endMinute -
      (getDaysBetween(a.startDay, a.endDay) * DAY + a.endMinute)
  );
}

/** Now on the user's clock: "2026-12-23T14:30". */
export function getCurrentDateTime(now = new Date()): ISODateTime {
  return `${toISODate(now)}T${toClock(now.getHours() * HOUR + now.getMinutes())}`;
}

/** Tells the time now, and again at the start of every minute. Returns how to stop it. */
export function attachEventCalendarClock(onTick: (now: ISODateTime) => void): () => void {
  let stop = () => {};
  const tick = () => {
    const now = new Date();
    onTick(getCurrentDateTime(now));
    stop = delay(tick, 60_000 - (now.getTime() % 60_000));
  };
  tick();
  return () => stop();
}

/* ---------- Which days ---------- */

/**
 * The view behind a day and "2 more": the day, or else the list. Null when
 * there is neither; the month then has to show every event.
 */
export function getEventCalendarDayView(views: readonly EventCalendarView[]): "day" | "agenda" | null {
  return views.includes("day") ? "day" : views.includes("agenda") ? "agenda" : null;
}

const isWeekend = (date: ISODate) => [0, 6].includes(getWeekday(date));

function listDays(from: ISODate, to: ISODate, showWeekends: boolean): ISODate[] {
  const days = Array.from({ length: getDaysBetween(from, to) + 1 }, (_, i) => addDays(from, i));
  return showWeekends ? days : days.filter((day) => !isWeekend(day));
}

/** The days in view. */
export function getEventCalendarDays(
  view: EventCalendarView,
  date: ISODate,
  options: EventCalendarOptions = {},
): ISODate[] {
  const { firstDayOfWeek, showWeekends } = resolveEventCalendarOptions(options);
  if (view === "day") return [date];
  if (view === "week") {
    const first = startOfWeek(date, firstDayOfWeek);
    return listDays(first, addDays(first, 6), showWeekends);
  }
  if (view === "agenda") return listDays(startOfMonth(date), endOfMonth(date), true);
  const first = startOfWeek(startOfMonth(date), firstDayOfWeek);
  return listDays(first, addDays(startOfWeek(endOfMonth(date), firstDayOfWeek), 6), showWeekends);
}

/** The day with the Tab stop: the chosen one, or the nearest that is in view. */
export function getEventCalendarTabStop(days: readonly ISODate[], date: ISODate): ISODate | undefined {
  return days.find((day) => day >= date) ?? days[days.length - 1];
}

function skipWeekend(date: ISODate, direction: -1 | 1, showWeekends: boolean): ISODate {
  let day = date;
  while (!showWeekends && isWeekend(day)) day = addDays(day, direction);
  return day;
}

/** Previous or next month, week or day. */
export function navigateEventCalendar(
  view: EventCalendarView,
  date: ISODate,
  direction: -1 | 1,
  options: EventCalendarOptions = {},
): ISODate {
  if (view === "week") return addDays(date, 7 * direction);
  if (view === "day")
    return skipWeekend(
      addDays(date, direction),
      direction,
      resolveEventCalendarOptions(options).showWeekends,
    );
  return addMonths(date, direction);
}

/** Where a key on a day goes, or null for other keys. */
export function getEventCalendarKeyDate(
  key: string,
  view: EventCalendarView,
  date: ISODate,
  options: EventCalendarOptions & { rtl?: boolean } = {},
): ISODate | null {
  const { showWeekends, firstDayOfWeek } = resolveEventCalendarOptions(options);
  const go = (days: number, direction: -1 | 1) => skipWeekend(addDays(date, days), direction, showWeekends);
  const forward = options.rtl ? -1 : 1;
  switch (key) {
    case Keys.ArrowRight:
      return go(forward, forward);
    case Keys.ArrowLeft:
      return go(-forward, -forward as -1 | 1);
    case Keys.ArrowDown:
      return view === "month" ? addDays(date, 7) : null;
    case Keys.ArrowUp:
      return view === "month" ? addDays(date, -7) : null;
    case Keys.Home:
      return skipWeekend(startOfWeek(date, firstDayOfWeek), 1, showWeekends);
    case Keys.End:
      return skipWeekend(addDays(startOfWeek(date, firstDayOfWeek), 6), -1, showWeekends);
    case "PageDown":
      return navigateEventCalendar(view, date, 1, options);
    case "PageUp":
      return navigateEventCalendar(view, date, -1, options);
    default:
      return null;
  }
}

/* ---------- Texts ---------- */

/** "December 2026", "Dec 21 – 27, 2026" or "Wednesday, December 23, 2026". */
export function getEventCalendarTitle(
  view: EventCalendarView,
  date: ISODate,
  options: EventCalendarOptions = {},
): string {
  const { locale } = resolveEventCalendarOptions(options);
  if (view === "day") return formatDate(date, locale, { dateStyle: "full" });
  if (view !== "week") return formatDate(date, locale, { month: "long", year: "numeric" });
  const days = getEventCalendarDays("week", date, options);
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).formatRange(
    fromISODate(days[0]!),
    fromISODate(days[days.length - 1]!),
  );
}

export interface EventCalendarDayHead {
  date: ISODate;
  /** "23" */
  day: string;
  /** "Wed" */
  weekday: string;
  weekdayLong: string;
  /** "Wednesday, December 23" */
  label: string;
  today: boolean;
}

export function getEventCalendarDayHead(
  date: ISODate,
  today: ISODate,
  options: EventCalendarOptions = {},
): EventCalendarDayHead {
  const { locale } = resolveEventCalendarOptions(options);
  return {
    date,
    day: formatDate(date, locale, { day: "numeric" }),
    weekday: formatDate(date, locale, { weekday: "short" }),
    weekdayLong: formatDate(date, locale, { weekday: "long" }),
    label: formatDate(date, locale, { weekday: "long", month: "long", day: "numeric" }),
    today: date === today,
  };
}

/** "9:00 AM", or nothing for whole days. */
export function getEventStartText(event: CalendarEventInput, options: EventCalendarOptions = {}): string {
  const span = toSpan(event);
  return !span || span.allDay ? "" : formatTime(toClock(span.startMinute), options);
}

/** "9:00 AM – 10:00 AM" or "All day". */
export function getEventTimeText(
  event: CalendarEventInput,
  options: EventCalendarOptions = {},
  labels: Pick<EventCalendarLabels, "allDay"> = EVENT_CALENDAR_LABELS,
): string {
  const span = toSpan(event);
  if (!span) return "";
  const { locale } = resolveEventCalendarOptions(options);
  const several = span.endDay > span.startDay;
  const day = (date: ISODate) =>
    several ? formatDate(date, locale, { month: "short", day: "numeric" }) : "";
  if (span.allDay) return several ? `${day(span.startDay)} – ${day(span.endDay)}` : labels.allDay;
  const time = (date: ISODate, minute: number) => cx(day(date), formatTime(toClock(minute), options));
  return `${time(span.startDay, span.startMinute)} – ${time(span.endDay, span.endMinute)}`;
}

/** For screen readers: "Product demo, Wednesday, December 23, 9:00 AM – 10:00 AM". */
export function getEventLabel(
  event: CalendarEventInput,
  options: EventCalendarOptions = {},
  labels?: Pick<EventCalendarLabels, "allDay">,
): string {
  const span = toSpan(event);
  if (!span) return event.title;
  const { locale } = resolveEventCalendarOptions(options);
  const day = formatDate(span.startDay, locale, { weekday: "long", month: "long", day: "numeric" });
  return [event.title, span.endDay === span.startDay && day, getEventTimeText(event, options, labels)]
    .filter(Boolean)
    .join(", ");
}

/* ---------- Month, and the row for whole days ---------- */

export interface PlacedEvent {
  event: CalendarEventInput;
  /** The line below the number of the day, from 0. */
  lane: number;
  /** Days wide, and the last of those days. */
  span: number;
  until: ISODate;
  /** It started before this row, or goes on after it. */
  before: boolean;
  after: boolean;
}

/** Gives every event the first free line. An event of several days keeps one line in the whole row. */
function placeRow(days: readonly ISODate[], spans: readonly Span[], max = Infinity, top?: string) {
  const placed: PlacedEvent[][] = days.map(() => []);
  const more = days.map(() => 0);
  const taken: boolean[][] = days.map(() => []);
  let lanes = 0;
  const isTop = (span: Span) => Number(span.event.value === top);
  for (const span of [...spans].sort((a, b) => isTop(b) - isTop(a) || compare(a, b))) {
    const from = days.findIndex((day) => day >= span.startDay && day <= span.endDay);
    if (from === -1) continue;
    let to = from;
    while (to + 1 < days.length && days[to + 1]! <= span.endDay) to += 1;
    let lane = 0;
    while (taken.slice(from, to + 1).some((day) => day[lane])) lane += 1;
    for (let i = from; i <= to; i++) {
      taken[i]![lane] = true;
      if (lane >= max) more[i]! += 1;
    }
    if (lane >= max) continue;
    lanes = Math.max(lanes, lane + 1);
    placed[from]!.push({
      event: span.event,
      lane,
      span: to - from + 1,
      until: days[to]!,
      before: span.startDay < days[from]!,
      after: span.endDay > days[to]!,
    });
  }
  return { placed, more, lanes };
}

export interface EventCalendarMonthDay extends EventCalendarDayHead {
  /** Belongs to the month before or after. */
  outside: boolean;
  events: PlacedEvent[];
  /** How many didn't fit. */
  more: number;
  /** All that happens on this day. */
  count: number;
}
export interface EventCalendarWeek {
  number: number;
  /** Lines that need room below the numbers. */
  lines: number;
  days: EventCalendarMonthDay[];
}

export function getEventCalendarMonth(
  events: readonly CalendarEventInput[],
  date: ISODate,
  today: ISODate,
  options: EventCalendarOptions = {},
  /** Value of the event on the first line, so that what is dragged is never behind "2 more". */
  top?: string,
): EventCalendarWeek[] {
  const { showWeekends, maxPerDay } = resolveEventCalendarOptions(options);
  const days = getEventCalendarDays("month", date, options);
  const spans = toSpans(events);
  const width = showWeekends ? 7 : 5;
  return Array.from({ length: days.length / width }, (_, week) => {
    const row = days.slice(week * width, (week + 1) * width);
    const { placed, more, lanes } = placeRow(row, spans, maxPerDay, top);
    return {
      number: getWeekNumber(row[Math.floor(width / 2)]!),
      lines: Number.isFinite(maxPerDay) ? maxPerDay + 1 : Math.max(3, lanes),
      days: row.map((day, i) => ({
        ...getEventCalendarDayHead(day, today, options),
        outside: day.slice(0, 7) !== date.slice(0, 7),
        events: placed[i]!,
        more: more[i]!,
        count: spans.filter((span) => isOn(span, day)).length,
      })),
    };
  });
}

/* ---------- Week and day ---------- */

export interface TimedEvent {
  event: CalendarEventInput;
  /** Parts of the column, 0 to 1. */
  top: number;
  height: number;
  /** Events at the same time are next to each other: its place, and how many there are. */
  column: number;
  columns: number;
  /** Too low for two lines of text. */
  short: boolean;
}

export interface EventCalendarTimeDay extends EventCalendarDayHead {
  /** Whole days, and what lasts 24 hours or longer. */
  allDay: PlacedEvent[];
  timed: TimedEvent[];
  count: number;
}
export interface EventCalendarTimes {
  days: EventCalendarTimeDay[];
  /** Lines needed for the whole days. */
  lanes: number;
  /** "9 AM", from the first hour to the last. */
  hours: Array<{ hour: number; text: string }>;
}

/** A shorter event is still drawn this long, or nobody could read or hit it. */
const SHORTEST = 20;

function placeTimes(spans: readonly Span[], day: ISODate, first: number, last: number): TimedEvent[] {
  const items = [...spans]
    .sort(compare)
    .map((span) => ({
      event: span.event,
      from: Math.max(first, span.startDay < day ? 0 : span.startMinute),
      to: Math.min(last, span.endDay > day ? DAY : span.endMinute),
    }))
    .filter((item) => item.to > item.from)
    .map((item) => {
      const to = Math.min(last, Math.max(item.to, item.from + SHORTEST));
      return { ...item, from: Math.min(item.from, to - SHORTEST), to, column: 0, columns: 1 };
    })
    .sort((a, b) => a.from - b.from || b.to - a.to);

  // A group is a run of events that overlap, also through each other. They share the width.
  let group: typeof items = [];
  let end = -1;
  const close = () => {
    const columns = Math.max(0, ...group.map((item) => item.column + 1));
    for (const item of group) item.columns = columns;
    group = [];
  };
  for (const item of items) {
    if (item.from >= end) close();
    let column = 0;
    while (group.some((other) => other.column === column && other.to > item.from)) column += 1;
    item.column = column;
    group.push(item);
    end = Math.max(group.length === 1 ? -1 : end, item.to);
  }
  close();

  return items.map(({ event, from, to, column, columns }) => ({
    event,
    top: (from - first) / (last - first),
    height: (to - from) / (last - first),
    column,
    columns,
    short: to - from < 45,
  }));
}

export function getEventCalendarTimes(
  events: readonly CalendarEventInput[],
  view: "week" | "day",
  date: ISODate,
  today: ISODate,
  options: EventCalendarOptions = {},
): EventCalendarTimes {
  const { locale, startHour, endHour, hourCycle } = resolveEventCalendarOptions(options);
  const days = getEventCalendarDays(view, date, options);
  const spans = toSpans(events);
  const isLong = (span: Span) =>
    span.allDay ||
    getDaysBetween(span.startDay, span.endDay) * DAY + span.endMinute - span.startMinute >= DAY;
  const { placed, lanes } = placeRow(days, spans.filter(isLong));
  const timed = spans.filter((span) => !isLong(span));
  const twelve = /[ap]\.?m/i.test(formatTime("09:00", { locale, hourCycle }));
  return {
    lanes,
    days: days.map((day, i) => ({
      ...getEventCalendarDayHead(day, today, options),
      allDay: placed[i]!,
      timed: placeTimes(
        timed.filter((span) => isOn(span, day)),
        day,
        startHour * HOUR,
        endHour * HOUR,
      ),
      count: spans.filter((span) => isOn(span, day)).length,
    })),
    hours: Array.from({ length: endHour - startHour }, (_, i) => {
      const text = formatTime(toClock((startHour + i) * HOUR), { locale, hourCycle });
      return { hour: startHour + i, text: twelve ? text.replace(/:00/, "") : text };
    }),
  };
}

/** Where a time is in a column, 0 to 1, or null when it is outside the hours in view. */
export function getEventCalendarTimeOffset(
  dateTime: ISODateTime,
  options: EventCalendarOptions = {},
): number | null {
  const { startHour, endHour } = resolveEventCalendarOptions(options);
  const minute = read(dateTime)?.minute ?? null;
  if (minute === null) return null;
  const offset = (minute - startHour * HOUR) / ((endHour - startHour) * HOUR);
  return offset >= 0 && offset <= 1 ? offset : null;
}

/** Where the week and day views start to show, 0 to 1: 8 in the morning, or so that now is in view. */
export function getEventCalendarScrollOffset(
  days: readonly ISODate[],
  now: ISODateTime,
  options: EventCalendarOptions = {},
): number {
  const { startHour, endHour } = resolveEventCalendarOptions(options);
  const time = read(now);
  const current = time?.minute != null && days.includes(time.day) ? time.minute / HOUR : null;
  const hour = current === null ? 8 : Math.max(Math.min(8, current - 1), current - 5);
  return Math.min(1, Math.max(0, (hour - startHour) / (endHour - startHour)));
}

/** Where a new event goes: an empty place that was pressed, or the chosen day after "Add event". */
export interface EventCalendarSlot {
  /** Ready to use as the `start` of your event: "2026-12-23T13:30", or "2026-12-23" when there is no time. */
  start: ISODateTime;
  date: ISODate;
  /** Only after a press between the hours, in the week and day views. */
  time?: ISOTime;
}

interface ScrollBox {
  scrollTop: number;
  scrollLeft: number;
  querySelector(selector: string): unknown;
}
interface ScrollPart {
  offsetHeight: number;
  children: ArrayLike<{ getBoundingClientRect(): { left: number; right: number } }>;
}

/** Scrolls the week and day views to a time (0 to 1), and on a small screen also to a day. */
export function scrollEventCalendar(box: ScrollBox, offset: number, dayIndex: number, rtl: boolean): void {
  const columns = box.querySelector("[data-event-columns]") as ScrollPart | null;
  // The first child is the hours.
  const [hours, day] = [columns?.children[0], columns?.children[dayIndex + 1]];
  if (!columns || !hours || !day) return;
  box.scrollTop = columns.offsetHeight * offset;
  const [axis, column] = [hours.getBoundingClientRect(), day.getBoundingClientRect()];
  box.scrollLeft += rtl ? column.right - axis.left : column.left - axis.right;
}

/** What `onAddEvent` gets. With `offset` (0 to 1), the half hour at that place in a column. */
export function getEventCalendarSlot(
  date: ISODate,
  offset?: number,
  options: EventCalendarOptions = {},
): EventCalendarSlot {
  if (offset === undefined) return { start: date, date };
  const { startHour, endHour } = resolveEventCalendarOptions(options);
  const halves = Math.floor(offset * (endHour - startHour) * 2);
  const last = (endHour - startHour) * 2 - 1;
  const time = toClock(startHour * HOUR + Math.min(last, Math.max(0, halves)) * 30);
  return { start: `${date}T${time}`, date, time };
}

/* ---------- Dragging ---------- */

/** An event was dropped in another place. */
export interface EventCalendarMove {
  /** The event with its new `start` and `end`: put it in `events` in place of the old one. */
  event: CalendarEventInput;
  previous: CalendarEventInput;
}

/** An event that is picked up. */
export interface EventCalendarDrag {
  /** As it was before. */
  event: CalendarEventInput;
  keyboard: boolean;
  /** Where the pointer grabbed it. */
  spot: EventCalendarSpot | null;
  /** How far it is from its old place. */
  days: number;
  minutes: number;
}

/** Dragging goes in steps of this many minutes. */
const STEP = 15;

export function canDragCalendarEvent(event: CalendarEventInput | undefined): boolean {
  return !!event && !event.locked && read(event.start) !== null;
}

/** The same event, some days and minutes later (or earlier, below 0). It lasts as long as before. */
export function shiftCalendarEvent(event: CalendarEventInput, days: number, minutes = 0): CalendarEventInput {
  const start = read(event.start);
  if (!start || (!days && !minutes)) return event;
  const shift = (value: ISODateTime) => {
    const time = read(value);
    if (!time) return value;
    // Whole days have no minutes to move, and other times keep how they are written.
    if (start.minute === null || !minutes) return addDays(time.day, days) + value.slice(10);
    const total = (time.minute ?? DAY) + minutes;
    const over = Math.floor(total / DAY);
    return `${addDays(time.day, days + over)}T${toClock(total - over * DAY)}`;
  };
  return { ...event, start: shift(event.start), ...(event.end !== undefined && { end: shift(event.end) }) };
}

export function startEventCalendarDrag(
  event: CalendarEventInput,
  spot: EventCalendarSpot | null = null,
): EventCalendarDrag {
  return { event, keyboard: spot === null, spot, days: 0, minutes: 0 };
}

/** The event in the place where it is now. */
export const getDraggedCalendarEvent = (drag: EventCalendarDrag): CalendarEventInput =>
  shiftCalendarEvent(drag.event, drag.days, drag.minutes);

/** The events as they are while one is dragged. */
export function getEventCalendarDraft(
  events: readonly CalendarEventInput[],
  drag: EventCalendarDrag | null,
): readonly CalendarEventInput[] {
  if (!drag || (!drag.days && !drag.minutes)) return events;
  const moved = getDraggedCalendarEvent(drag);
  return events.map((event) => (event.value === moved.value ? moved : event));
}

/** Keeps the start between the hours in view, unless it was outside them already. */
function limitMinutes(drag: EventCalendarDrag, minutes: number, options: EventCalendarOptions): number {
  const { startHour, endHour } = resolveEventCalendarOptions(options);
  const start = read(drag.event.start)?.minute ?? 0;
  const [first, last] = [startHour * HOUR, endHour * HOUR - STEP];
  if (start < first || start > last) return minutes;
  return Math.min(last, Math.max(first, start + minutes)) - start;
}

/** The drag with the pointer in another place. Returns the same object when the event stays where it is. */
export function moveEventCalendarDrag(
  drag: EventCalendarDrag,
  to: EventCalendarSpot,
  options: EventCalendarOptions = {},
): EventCalendarDrag {
  if (!drag.spot) return drag;
  const days = getDaysBetween(drag.spot.day, to.day);
  let minutes = 0;
  if (to.offset !== null && drag.spot.offset !== null) {
    const { startHour, endHour } = resolveEventCalendarOptions(options);
    const start = read(drag.event.start)?.minute ?? 0;
    const moved = (to.offset - drag.spot.offset) * (endHour - startHour) * HOUR;
    // On a quarter of an hour, also when it didn't start on one. A small move is no move.
    if (Math.abs(moved) >= STEP / 2)
      minutes = limitMinutes(drag, Math.round((start + moved) / STEP) * STEP - start, options);
  }
  return days === drag.days && minutes === drag.minutes ? drag : { ...drag, days, minutes };
}

/** The drag after an arrow key, or null for other keys. In a month up and down is a week, else a quarter. */
export function getEventCalendarDragKey(
  key: string,
  view: EventCalendarView,
  drag: EventCalendarDrag,
  options: EventCalendarOptions & { rtl?: boolean } = {},
): EventCalendarDrag | null {
  const start = read(getDraggedCalendarEvent(drag).start);
  if (!start) return null;
  if (key === Keys.ArrowUp || key === Keys.ArrowDown) {
    const direction = key === Keys.ArrowDown ? 1 : -1;
    if (view === "month") return { ...drag, days: drag.days + 7 * direction };
    if (start.minute === null) return drag;
    return { ...drag, minutes: limitMinutes(drag, drag.minutes + STEP * direction, options) };
  }
  if (key !== Keys.ArrowLeft && key !== Keys.ArrowRight) return null;
  const direction = (key === Keys.ArrowRight) !== !!options.rtl ? 1 : -1;
  const { showWeekends } = resolveEventCalendarOptions(options);
  const next = skipWeekend(addDays(start.day, direction), direction, showWeekends);
  return { ...drag, days: drag.days + getDaysBetween(start.day, next) };
}

/** Whether a day gets the dragged event. */
export function isEventCalendarDropDay(drag: EventCalendarDrag | null, day: ISODate): boolean {
  const span = drag && toSpan(getDraggedCalendarEvent(drag));
  return !!span && isOn(span, day);
}

/* ---------- List ---------- */

export interface EventCalendarAgendaDay extends EventCalendarDayHead {
  events: CalendarEventInput[];
}

/** Only the days of the month on which something happens. */
export function getEventCalendarAgenda(
  events: readonly CalendarEventInput[],
  date: ISODate,
  today: ISODate,
  options: EventCalendarOptions = {},
): EventCalendarAgendaDay[] {
  const spans = toSpans(events).sort(compare);
  return getEventCalendarDays("agenda", date, options).flatMap((day) => {
    const own = spans.filter((span) => isOn(span, day));
    return own.length
      ? [{ ...getEventCalendarDayHead(day, today, options), events: own.map((span) => span.event) }]
      : [];
  });
}
