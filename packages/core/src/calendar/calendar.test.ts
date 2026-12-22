import { describe, expect, it } from "vitest";
import {
  canNavigateCalendar,
  chooseCalendarDate,
  chooseCalendarPeriod,
  createCalendarState,
  fromCalendarDates,
  getCalendarButtonAttributes,
  getCalendarCellAttributes,
  getCalendarKeyState,
  getCalendarMonths,
  getCalendarNavLabels,
  getCalendarPeriods,
  getCalendarTitles,
  getCalendarWeekdays,
  goToToday,
  isCalendarDateDisabled,
  navigateCalendar,
  showCalendarDate,
  toCalendarDates,
  zoomOutCalendar,
  type CalendarOptions,
} from "./calendar";

const base: CalendarOptions = { today: "2026-12-22" };
const create = (options: CalendarOptions = {}, dates: string[] = []) =>
  createCalendarState(dates, { ...base, ...options });
const days = (options: CalendarOptions = {}, dates: string[] = [], state = create(options, dates)) =>
  getCalendarMonths(state, dates, { ...base, ...options }).flatMap((m) => m.weeks.flatMap((w) => w.days));
const pick = (list: ReturnType<typeof days>, key: keyof (typeof list)[number]) =>
  list.filter((d) => d[key]).map((d) => d.date.slice(5));

describe("calendar", () => {
  it("converts values", () => {
    expect(toCalendarDates("2026-12-22")).toEqual(["2026-12-22"]);
    expect(toCalendarDates("tomorrow")).toEqual([]);
    expect(toCalendarDates(["2026-12-24", "2026-12-22", "2026-12-24"])).toEqual(["2026-12-22", "2026-12-24"]);
    expect(toCalendarDates({ start: "2026-12-24", end: "2026-12-22" })).toEqual(["2026-12-22", "2026-12-24"]);
    expect(fromCalendarDates("range", ["2026-12-22"])).toBeNull();
    expect(fromCalendarDates("range", ["2026-12-22", "2026-12-24"])).toEqual({
      start: "2026-12-22",
      end: "2026-12-24",
    });
    expect(fromCalendarDates("single", [])).toBeNull();
  });

  it("draws a month in whole weeks", () => {
    const [month] = getCalendarMonths(create(), [], base);
    expect(month!.title).toBe("December 2026");
    expect(month!.weeks.length).toBe(5);
    expect(month!.weeks[0]!.days[0]).toMatchObject({ date: "2026-11-29", outside: true, hidden: false });
    expect(month!.weeks.map((w) => w.number)).toEqual([49, 50, 51, 52, 53]);
    expect(days({ fixedWeeks: true }).length).toBe(42);
    expect(days({ locale: "en-GB" })[0]!.date).toBe("2026-11-30");
    expect(days({ showOutsideDays: false })[0]!.hidden).toBe(true);
    expect(pick(days(), "today")).toEqual(["12-22"]);
    expect(pick(days(), "focused")).toEqual(["12-22"]);
    expect(getCalendarWeekdays({ locale: "en-GB" })[0]).toEqual({ short: "Mon", long: "Monday" });
    expect(getCalendarWeekdays({ firstDayOfWeek: 6 })[0]!.short).toBe("Sat");
  });

  it("starts at the value, the default month or today, within bounds", () => {
    expect(create({}, ["2025-03-04"])).toMatchObject({ month: "2025-03-01", focused: "2025-03-04" });
    expect(createCalendarState([], base, "2024-02-10").month).toBe("2024-02-01");
    expect(create({ max: "2020-05-05" }).focused).toBe("2020-05-05");
  });

  it("moves with the keyboard", () => {
    const move = (key: string, init = {}, options: CalendarOptions = {}, rtl = false) =>
      getCalendarKeyState(create(options), { key, shiftKey: false, ...init }, { ...base, ...options }, rtl)
        ?.focused;
    expect(move("ArrowRight")).toBe("2026-12-23");
    expect(move("ArrowRight", {}, {}, true)).toBe("2026-12-21");
    expect(move("ArrowUp")).toBe("2026-12-15");
    expect(move("Home")).toBe("2026-12-20");
    expect(move("End", {}, { firstDayOfWeek: 1 })).toBe("2026-12-27");
    expect(move("PageDown")).toBe("2027-01-22");
    expect(move("PageUp", { shiftKey: true })).toBe("2025-12-22");
    expect(move("ArrowDown", {}, { max: "2026-12-24" })).toBe("2026-12-24");
    expect(move("Enter")).toBeUndefined();
  });

  it("scrolls just far enough", () => {
    const options = { ...base, numberOfMonths: 2 };
    const state = createCalendarState([], options);
    expect(showCalendarDate(state, "2027-01-05", options).month).toBe("2026-12-01");
    expect(showCalendarDate(state, "2027-02-05", options).month).toBe("2027-01-01");
    expect(showCalendarDate(state, "2026-10-05", options).month).toBe("2026-10-01");
  });

  it("navigates, taking the focused day along, up to the bounds", () => {
    const options = { ...base, min: "2026-11-10" };
    const back = navigateCalendar(create(options), -1, options);
    expect(back).toMatchObject({ month: "2026-11-01", focused: "2026-11-22" });
    expect(canNavigateCalendar(back, -1, options)).toBe(false);
    expect(navigateCalendar(back, -1, options)).toBe(back);
    const months = zoomOutCalendar(create());
    expect(navigateCalendar(months, 1, base).month).toBe("2027-12-01");
  });

  it("zooms out to months and years, and back in", () => {
    const months = zoomOutCalendar(create());
    expect(getCalendarTitles(months, base)).toEqual([{ text: "2026", action: "choose another year" }]);
    expect(getCalendarNavLabels(months.view).next).toBe("Next year");
    const items = getCalendarPeriods(months, ["2026-03-05"], base).flat();
    expect(items.map((m) => m.text)[11]).toBe("Dec");
    expect(items.filter((m) => m.selected).map((m) => m.label)).toEqual(["March 2026"]);
    const years = zoomOutCalendar(months);
    expect(getCalendarTitles(years, base)[0]).toEqual({ text: "2016 – 2027", action: null });
    expect(getCalendarKeyState(years, { key: "ArrowDown", shiftKey: false }, base)!.focused).toBe(
      "2029-12-22",
    );
    expect(getCalendarKeyState(months, { key: "Home", shiftKey: false }, base)!.focused).toBe("2026-10-22");
    const chosen = chooseCalendarPeriod(years, "2020-01-01", base);
    expect(chosen).toMatchObject({ view: "months", month: "2020-01-01" });
    expect(chooseCalendarPeriod(chosen, "2020-05-01", base)).toMatchObject({
      view: "days",
      month: "2020-05-01",
    });
    const limited = { ...base, max: "2026-06-15" };
    const may = getCalendarPeriods(zoomOutCalendar(create(limited)), [], limited).flat();
    expect(may.filter((m) => m.disabled).length).toBe(6);
  });

  it("zooms out of the second month", () => {
    const options = { ...base, numberOfMonths: 2 };
    expect(zoomOutCalendar(createCalendarState([], options), 1).month).toBe("2027-01-01");
  });

  it("chooses one or several days", () => {
    const one = chooseCalendarDate(create(), [], "2026-12-24", base);
    expect(one).toMatchObject({ dates: ["2026-12-24"], done: true });
    expect(chooseCalendarDate(one.state, one.dates, "2026-12-24", base).dates).toBe(one.dates);
    const several = { ...base, mode: "multiple", maxSelected: 2 } as const;
    const two = chooseCalendarDate(create(), ["2026-12-24"], "2026-12-20", several);
    expect(two).toMatchObject({ dates: ["2026-12-20", "2026-12-24"], done: false });
    expect(chooseCalendarDate(two.state, two.dates, "2026-12-25", several).dates).toBe(two.dates);
    expect(chooseCalendarDate(two.state, two.dates, "2026-12-20", several).dates).toEqual(["2026-12-24"]);
    expect(chooseCalendarDate(create(), [], "2026-12-24", { ...base, readOnly: true }).dates).toEqual([]);
  });

  it("chooses a period in two steps, in either order, showing it before", () => {
    const options = { ...base, mode: "range" } as const;
    const first = chooseCalendarDate(create(options), [], "2026-12-24", options);
    expect(first).toMatchObject({ dates: [], done: false, state: { start: "2026-12-24" } });
    const hovered = { ...first.state, hovered: "2026-12-22" };
    const shown = days(options, [], hovered);
    expect(pick(shown, "inRange")).toEqual(["12-22", "12-23", "12-24"]);
    expect(pick(shown, "selected")).toEqual(["12-24"]);
    expect(getCalendarCellAttributes(shown.find((d) => d.date === "2026-12-23")!)).toMatchObject({
      "aria-selected": "false",
      "data-in-range": "",
      "data-preview": "",
    });
    const second = chooseCalendarDate(hovered, [], "2026-12-22", options);
    expect(second).toMatchObject({ dates: ["2026-12-22", "2026-12-24"], done: true, state: { start: null } });
  });

  it("limits the days", () => {
    const weekend = (date: string) => /-(19|20|26|27)$/.test(date);
    expect(pick(days({ isDateDisabled: weekend, min: "2026-12-10" }), "disabled")).toHaveLength(15);
    const range = { mode: "range", minDays: 2, maxDays: 5 } as const;
    expect(isCalendarDateDisabled("2026-12-22", range, "2026-12-22")).toBe(true);
    expect(isCalendarDateDisabled("2026-12-26", range, "2026-12-22")).toBe(false);
    expect(isCalendarDateDisabled("2026-12-17", range, "2026-12-22")).toBe(true);
    const [day] = days({ min: "2027-01-01" });
    expect(getCalendarButtonAttributes(day!)).toMatchObject({ "aria-disabled": "true", tabIndex: -1 });
  });

  it("goes to today", () => {
    const away = zoomOutCalendar(create({}, ["2020-01-01"]));
    expect(goToToday(away, [], base)).toMatchObject({
      dates: ["2026-12-22"],
      state: { view: "days", month: "2026-12-01" },
    });
    expect(goToToday(away, [], { ...base, mode: "range" }).dates).toEqual([]);
  });
});
