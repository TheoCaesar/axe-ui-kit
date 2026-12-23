import { describe, expect, it } from "vitest";
import {
  canDragCalendarEvent,
  getDraggedCalendarEvent,
  getEventCalendarDragKey,
  moveEventCalendarDrag,
  shiftCalendarEvent,
  startEventCalendarDrag,
  type EventCalendarDrag,
  getEventCalendarAgenda,
  getEventCalendarDays,
  getEventCalendarKeyDate,
  getEventCalendarMonth,
  getEventCalendarSlot,
  getEventCalendarScrollOffset,
  getEventCalendarTabStop,
  getEventCalendarTimeOffset,
  getEventCalendarTimes,
  getEventCalendarTitle,
  getEventLabel,
  getEventTimeText,
  navigateEventCalendar,
  type CalendarEventInput,
} from "./event-calendar";

const today = "2026-12-23";
const event = (value: string, start: string, end?: string): CalendarEventInput => ({
  value,
  title: value,
  start,
  end,
});
const monday = { firstDayOfWeek: 1 };

describe("days", () => {
  it("knows which days are in view", () => {
    const month = getEventCalendarDays("month", today, monday);
    expect([month[0], month.at(-1), month.length]).toEqual(["2026-11-30", "2027-01-03", 35]);
    expect(getEventCalendarDays("week", today, { ...monday, showWeekends: false })).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
    ]);
    expect(getEventCalendarDays("day", today)).toEqual([today]);
    expect(getEventCalendarTabStop(["2026-12-21", "2026-12-25"], "2026-12-27")).toBe("2026-12-25");
  });

  it("goes to another period and follows the keys", () => {
    expect(navigateEventCalendar("month", "2026-12-31", 1)).toBe("2027-01-31");
    expect(navigateEventCalendar("day", "2026-12-25", 1, { showWeekends: false })).toBe("2026-12-28");
    const key = (name: string, view: "month" | "week" = "month", rtl = false) =>
      getEventCalendarKeyDate(name, view, today, { ...monday, rtl });
    expect(["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].map((name) => key(name))).toEqual([
      "2026-12-24",
      "2026-12-22",
      "2026-12-30",
      "2026-12-16",
    ]);
    expect([key("Home"), key("End"), key("PageDown"), key("a")]).toEqual([
      "2026-12-21",
      "2026-12-27",
      "2027-01-23",
      null,
    ]);
    expect(key("ArrowRight", "week", true)).toBe("2026-12-22");
    expect(key("ArrowDown", "week")).toBeNull();
  });
});

describe("texts", () => {
  it("names periods and events", () => {
    expect(getEventCalendarTitle("month", today)).toBe("December 2026");
    expect(getEventCalendarTitle("week", today, monday).replace(/\s/g, " ")).toBe("Dec 21 – 27, 2026");
    expect(getEventCalendarTitle("day", today)).toBe("Wednesday, December 23, 2026");
    const demo = event("Demo", "2026-12-23T09:00");
    expect(getEventLabel(demo)).toBe("Demo, Wednesday, December 23, 9:00 AM – 10:00 AM");
    expect(getEventTimeText(demo, { hourCycle: 24 })).toBe("09:00 – 10:00");
    expect(getEventTimeText(event("Trip", "2026-12-23", "2026-12-26"))).toBe("Dec 23 – Dec 26");
    expect(getEventTimeText(event("Off", "2026-12-23"))).toBe("All day");
  });
});

describe("month", () => {
  it("gives an event of several days one line, cut at the end of the week", () => {
    const weeks = getEventCalendarMonth(
      [event("a", "2026-12-26T09:00"), event("trip", "2026-12-25", "2026-12-29"), event("bad", "soon")],
      today,
      today,
      monday,
    );
    const fourth = weeks[3]!;
    const friday = fourth.days[4]!;
    expect(friday.events).toEqual([
      expect.objectContaining({ lane: 0, span: 3, before: false, after: true }),
    ]);
    expect(fourth.days[5]!.events[0]).toMatchObject({ event: { value: "a" }, lane: 1, span: 1 });
    expect(weeks[4]!.days[0]!.events[0]).toMatchObject({ span: 2, before: true, after: false });
    expect(fourth.days[2]!.today).toBe(true);
    expect(weeks[0]!.days[0]!.outside).toBe(true);
    expect(fourth.number).toBe(52);
  });

  it("counts what doesn't fit", () => {
    const five = [9, 10, 11, 12, 13].map((hour) =>
      event(`e${hour}`, `2026-12-23T${hour < 10 ? "09" : hour}:00`),
    );
    const day = getEventCalendarMonth(five, today, today, monday)[3]!.days[2]!;
    expect(day.events.map((one) => one.event.value)).toEqual(["e9", "e10", "e11"]);
    expect(day.more).toBe(2);
  });

  it("ends at midnight without touching the next day", () => {
    const weeks = getEventCalendarMonth(
      [event("late", "2026-12-23T22:00", "2026-12-24T00:00")],
      today,
      today,
      monday,
    );
    expect(weeks[3]!.days[2]!.events[0]!.span).toBe(1);
  });
});

it("gives a start for a new event", () => {
  expect(getEventCalendarSlot(today)).toEqual({ start: today, date: today });
  expect(getEventCalendarSlot(today, 0.5)).toEqual({ start: `${today}T12:00`, date: today, time: "12:00" });
});

describe("week and day", () => {
  const place = (events: CalendarEventInput[], options = {}) =>
    getEventCalendarTimes(events, "day", today, today, options).days[0]!.timed.map((one) => [
      one.event.value,
      one.column,
      one.columns,
    ]);

  it("puts events at the same time next to each other", () => {
    expect(
      place([
        event("a", "2026-12-23T09:00", "2026-12-23T11:00"),
        event("b", "2026-12-23T10:00", "2026-12-23T12:00"),
        event("c", "2026-12-23T11:00", "2026-12-23T12:00"),
        event("d", "2026-12-23T12:00", "2026-12-23T13:00"),
      ]),
    ).toEqual([
      ["a", 0, 2],
      ["b", 1, 2],
      ["c", 0, 2],
      ["d", 0, 1],
    ]);
  });

  it("places by the hours in view, and cuts what is outside", () => {
    const options = { startHour: 8, endHour: 18 };
    const { days, hours } = getEventCalendarTimes(
      [event("early", "2026-12-23T07:00", "2026-12-23T09:00"), event("night", "2026-12-23T22:00")],
      "day",
      today,
      today,
      options,
    );
    expect(days[0]!.timed).toEqual([expect.objectContaining({ top: 0, height: 0.1 })]);
    expect([hours[0]!.text, hours.at(-1)!.text]).toEqual(["8 AM", "5 PM"]);
    expect(getEventCalendarTimeOffset("2026-12-23T13:00", options)).toBe(0.5);
    expect(getEventCalendarTimeOffset("2026-12-23T07:00", options)).toBeNull();
    expect([0, 0.52, 1].map((offset) => getEventCalendarSlot(today, offset, options).time)).toEqual([
      "08:00",
      "13:00",
      "17:30",
    ]);
  });

  it("splits a night over two days, and keeps long ones on top", () => {
    const { days, lanes } = getEventCalendarTimes(
      [
        event("night", "2026-12-23T22:00", "2026-12-24T06:00"),
        event("fair", "2026-12-22T09:00", "2026-12-24T17:00"),
      ],
      "week",
      today,
      today,
      monday,
    );
    expect(days.map((day) => day.timed.length)).toEqual([0, 0, 1, 1, 0, 0, 0]);
    expect(days[3]!.timed[0]).toMatchObject({ top: 0, height: 0.25 });
    expect(days[1]!.allDay[0]).toMatchObject({ span: 3, lane: 0 });
    expect(lanes).toBe(1);
  });
});

describe("dragging", () => {
  const spot = (day: string, offset: number | null = null) => ({ day, offset });
  const place = (drag: EventCalendarDrag) => {
    const { start, end } = getDraggedCalendarEvent(drag);
    return end ? [start, end] : start;
  };

  it("moves an event and keeps how long it lasts", () => {
    const night = event("night", "2026-12-23T22:00", "2026-12-24T06:00");
    expect(shiftCalendarEvent(night, 0)).toBe(night);
    expect(shiftCalendarEvent(night, 7, 150)).toMatchObject({
      start: "2026-12-31T00:30",
      end: "2026-12-31T08:30",
    });
    expect(shiftCalendarEvent(event("trip", "2026-12-31", "2027-01-02"), -1)).toMatchObject({
      start: "2026-12-30",
      end: "2027-01-01",
    });
  });

  it("follows the pointer by days and quarters, from where it was grabbed", () => {
    const trip = startEventCalendarDrag(event("trip", "2026-12-21", "2026-12-23"), spot("2026-12-22"));
    expect(place(moveEventCalendarDrag(trip, spot("2026-12-29")))).toEqual(["2026-12-28", "2026-12-30"]);
    const start = startEventCalendarDrag(event("a", "2026-12-23T10:00"), spot(today, 10.5 / 24));
    expect(place(moveEventCalendarDrag(start, spot("2026-12-24", 12.8 / 24)))).toBe("2026-12-24T12:15");
    expect(moveEventCalendarDrag(start, spot(today, 10.55 / 24))).toBe(start);
    const office = { startHour: 8, endHour: 18 };
    const early = startEventCalendarDrag(event("a", "2026-12-23T09:00"), spot(today, 0.1));
    expect(place(moveEventCalendarDrag(early, spot(today, -1), office))).toBe("2026-12-23T08:00");
    expect(place(moveEventCalendarDrag(early, spot(today, 3), office))).toBe("2026-12-23T17:45");
  });

  it("moves with the arrow keys, over a hidden weekend", () => {
    const friday = startEventCalendarDrag(event("a", "2026-12-25T10:00"));
    const press = (key: string, view: "month" | "week", options = {}) =>
      place(getEventCalendarDragKey(key, view, friday, options)!);
    expect(press("ArrowRight", "week", { showWeekends: false })).toBe("2026-12-28T10:00");
    expect(press("ArrowRight", "week", { rtl: true })).toBe("2026-12-24T10:00");
    expect(press("ArrowDown", "week")).toBe("2026-12-25T10:15");
    expect(press("ArrowUp", "month")).toBe("2026-12-18T10:00");
    expect(getEventCalendarDragKey("x", "week", friday)).toBeNull();
  });

  it("shows what is dragged on the first line, also on a full day", () => {
    const full = ["a", "b", "c", "d"].map((value) =>
      event(value, `${today}T0${value.charCodeAt(0) - 96}:00`),
    );
    const cell = (top?: string) =>
      getEventCalendarMonth(full, today, today, monday, top)
        .flatMap((week) => week.days)
        .find((day) => day.date === today)!;
    expect(cell().events.map((one) => one.event.value)).toEqual(["a", "b", "c"]);
    expect(cell("d").events.map((one) => one.event.value)).toEqual(["d", "a", "b"]);
  });

  it("leaves locked events and wrong dates alone", () => {
    expect(canDragCalendarEvent({ ...event("a", today), locked: true })).toBe(false);
    expect(canDragCalendarEvent(event("x", "soon"))).toBe(false);
    expect(canDragCalendarEvent(event("a", today))).toBe(true);
  });
});

it("starts to show in the morning, unless now would be out of view", () => {
  const at = (now: string) => getEventCalendarScrollOffset([today], now) * 24;
  expect([
    at("2026-12-22T20:00"),
    at("2026-12-23T06:00"),
    at("2026-12-23T11:00"),
    at("2026-12-23T18:00"),
  ]).toEqual([8, 5, 8, 13]);
});

it("lists only the days with events", () => {
  const list = getEventCalendarAgenda(
    [event("b", "2026-12-23T12:00"), event("a", "2026-12-23T09:00"), event("next", "2027-01-02")],
    today,
    today,
  );
  expect(list.map((day) => [day.date, day.events.map((one) => one.value)])).toEqual([[today, ["a", "b"]]]);
});
