import { describe, expect, it } from "vitest";
import {
  commitTimeText,
  formatTime,
  getCurrentTime,
  getHourCycle,
  getTimeColumnKeyAction,
  getTimeColumns,
  getTimeParts,
  getTimePlaceholder,
  getTimeScrollIndex,
  isTimeAllowed,
  parseTime,
} from "./time-picker";

describe("reading and writing times", () => {
  it("reads what people type", () => {
    const cases: [string, string | null][] = [
      ["9", "09:00"],
      ["930", "09:30"],
      ["0930", "09:30"],
      ["9:30", "09:30"],
      ["9.30 pm", "21:30"],
      ["9p", "21:00"],
      ["21h30", "21:30"],
      ["12 am", "00:00"],
      ["12 PM", "12:00"],
      ["21:30 pm", "21:30"],
      ["21:30 am", null],
      ["25:00", null],
      ["9:75", null],
      ["soon", null],
      ["", null],
    ];
    for (const [text, time] of cases) expect([text, parseTime(text)]).toEqual([text, time]);
    expect(parseTime("93015", { showSeconds: true })).toBe("09:30:15");
  });

  it("follows the language", () => {
    expect(getHourCycle()).toBe(12);
    expect(getHourCycle({ locale: "nl-NL" })).toBe(24);
    expect(formatTime("21:05")).toBe("9:05 PM");
    expect(formatTime("00:05", { hourCycle: 24 })).toBe("00:05");
    expect(formatTime("21:05:09", { locale: "nl-NL", showSeconds: true })).toBe("21:05:09");
    expect(formatTime("nonsense")).toBe("");
    expect(getTimePlaceholder()).toBe("hh:mm AM");
    expect(getTimePlaceholder({ locale: "de-DE", showSeconds: true })).toBe("hh:mm:ss");
    for (const locale of ["en-US", "en-GB", "ja-JP", "ko-KR", "es-ES"])
      for (const hourCycle of [12, 24] as const)
        expect(parseTime(formatTime("21:05", { locale, hourCycle }), { locale, hourCycle })).toBe("21:05");
  });

  it("only takes real times", () => {
    expect(getTimeParts("09:30")).toEqual({ hour: 9, minute: 30, second: 0 });
    for (const wrong of ["9:30", "24:00", "09:60", null, 5]) expect(getTimeParts(wrong)).toBeNull();
  });
});

describe("limits", () => {
  it("keeps to min, max and your own rule", () => {
    const rules = { min: "09:00", max: "17:00", isTimeDisabled: (time: string) => time.startsWith("12") };
    expect(["08:59", "09:00", "12:30", "17:00", "17:01"].map((time) => isTimeAllowed(time, rules))).toEqual([
      false,
      true,
      false,
      true,
      false,
    ]);
    expect(commitTimeText("8", rules)).toEqual({ ignore: true });
    expect(commitTimeText("", rules)).toEqual({ ignore: false, value: null });
  });

  it("can go over midnight", () => {
    const night = { min: "22:00", max: "06:00" };
    expect(["23:00", "05:00", "12:00"].map((time) => isTimeAllowed(time, night))).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("rounds now down to a choice", () => {
    const now = new Date(2026, 11, 22, 14, 38, 20);
    expect(getCurrentTime({}, now)).toBe("14:38");
    expect(getCurrentTime({ step: 15 }, now)).toBe("14:30");
    expect(getCurrentTime({ showSeconds: true }, now)).toBe("14:38:20");
  });
});

describe("lists", () => {
  it("has hours, minutes and AM/PM", () => {
    const columns = getTimeColumns("21:30", { step: 15 });
    expect(columns.map((column) => column.unit)).toEqual(["hours", "minutes", "period"]);
    const [hours, minutes, period] = columns;
    expect(hours!.options.slice(0, 2).map((option) => [option.text, option.time])).toEqual([
      ["12", "12:30"],
      ["1", "13:30"],
    ]);
    expect(hours!.options.find((option) => option.selected)!.text).toBe("9");
    expect(minutes!.options.map((option) => option.text)).toEqual(["00", "15", "30", "45"]);
    expect(period!.options.map((option) => [option.text, option.time, option.selected])).toEqual([
      ["AM", "09:30", false],
      ["PM", "21:30", true],
    ]);
  });

  it("moves to the first allowed minute of an hour", () => {
    const [hours, minutes] = getTimeColumns("10:00", { hourCycle: 24, min: "09:30", max: "17:00" });
    expect(hours!.options).toHaveLength(24);
    expect(hours!.options[9]).toMatchObject({ time: "09:30", disabled: false });
    expect(hours!.options[8]!.disabled).toBe(true);
    expect(minutes!.options[59]!.disabled).toBe(false);
  });

  it("finds a time in the other half of the day", () => {
    const period = getTimeColumns("09:00", { min: "09:00", max: "14:00" })[2]!;
    expect(period.options[1]).toMatchObject({ time: "12:00", disabled: false });
    expect(getTimeColumns("09:00", { max: "11:00" })[2]!.options[1]!.disabled).toBe(true);
  });

  it("can be one list with only what is possible", () => {
    const [times, ...others] = getTimeColumns(null, {
      view: "list",
      min: "09:00",
      max: "11:00",
      isTimeDisabled: (time) => time === "10:00",
    });
    expect(others).toEqual([]);
    expect(times!.options.map((option) => option.text)).toEqual([
      "9:00 AM",
      "9:30 AM",
      "10:00 AM",
      "10:30 AM",
      "11:00 AM",
    ]);
    expect(times!.options[2]!.disabled).toBe(true);
    // Nothing chosen: show the next time from now.
    expect(getTimeScrollIndex(times!, new Date(2026, 0, 1, 9, 40))).toBe(2);
  });

  it("goes past what is disabled, and round", () => {
    const { options } = getTimeColumns("09:30", {
      view: "list",
      min: "09:00",
      max: "11:00",
      isTimeDisabled: (time) => time === "10:00",
    })[0]!;
    expect(getTimeColumnKeyAction("ArrowDown", options)).toEqual({ type: "choose", index: 3 });
    expect(getTimeColumnKeyAction("Home", options)).toEqual({ type: "choose", index: 0 });
    expect(getTimeColumnKeyAction("End", options)).toEqual({ type: "choose", index: 4 });
    expect(getTimeColumnKeyAction("PageDown", options)).toEqual({ type: "choose", index: 4 });
    expect(
      getTimeColumnKeyAction(
        "ArrowUp",
        options.map((o, i) => ({ ...o, selected: i === 0 })),
      ),
    ).toEqual({
      type: "choose",
      index: 4,
    });
    expect(getTimeColumnKeyAction("ArrowRight", options, true)).toEqual({ type: "column", direction: -1 });
    expect(getTimeColumnKeyAction("Enter", options)).toEqual({ type: "done" });
    expect(getTimeColumnKeyAction("x", options)).toBeNull();
  });
});
