import { describe, expect, it } from "vitest";
import {
  commitDateText,
  getDatePickerClassName,
  getDatePickerFormValues,
  getDatePickerTexts,
  getPresetDates,
  isPresetActive,
  opensDatePicker,
} from "./date-picker";

const options = { locale: "en-US", today: "2026-12-22" };

describe("date picker", () => {
  it("builds class names", () => {
    expect(getDatePickerClassName({ size: "sm" })).toContain("nexa-input--sm nexa-date-picker");
    expect(getDatePickerClassName({ mode: "multiple" })).toContain("nexa-date-picker--pick-only");
  });

  it("writes the fields", () => {
    expect(getDatePickerTexts("single", [], "en-US")).toEqual([""]);
    expect(getDatePickerTexts("range", ["2026-12-22", null], "en-GB")).toEqual(["22/12/2026", ""]);
    const three = ["2026-12-22", "2026-12-23", "2026-12-24"];
    expect(getDatePickerTexts("multiple", three, "en-US", { month: "short", day: "numeric" })).toEqual([
      "Dec 22, Dec 23 & 1 more",
    ]);
    const more = (count: number) => `en nog ${count}`;
    expect(getDatePickerTexts("multiple", three, "nl-NL", { day: "numeric" }, 1, more)).toEqual([
      "22 en nog 2",
    ]);
    expect(getDatePickerTexts("multiple", three, "en-US", { day: "numeric" }, 3)).toEqual(["22, 23, 24"]);
  });

  it("reads one date", () => {
    expect(commitDateText("12/24", 0, [null], options)).toEqual({ type: "change", dates: ["2026-12-24"] });
    expect(commitDateText(" ", 0, ["2026-12-22"], options)).toEqual({ type: "change", dates: [] });
    expect(commitDateText("soon", 0, [null], options)).toEqual({ type: "ignore" });
    expect(commitDateText("12/24", 0, [null], { ...options, max: "2026-12-23" })).toEqual({ type: "ignore" });
  });

  it("reads a period, half by half", () => {
    const range = { ...options, mode: "range" } as const;
    const half = commitDateText("12/24", 0, [], range);
    expect(half).toEqual({ type: "partial", dates: ["2026-12-24", null] });
    expect(commitDateText("12/20", 1, ["2026-12-24", null], range)).toEqual({
      type: "change",
      dates: ["2026-12-20", "2026-12-24"],
    });
    expect(commitDateText("", 0, ["2026-12-24", null], range)).toEqual({ type: "change", dates: [] });
    expect(commitDateText("12/30", 1, ["2026-12-24", null], { ...range, maxDays: 3 }).type).toBe("ignore");
  });

  it("offers presets that fit", () => {
    const week = { label: "This week", value: () => ({ start: "2026-12-21", end: "2026-12-27" }) };
    const range = { mode: "range" } as const;
    expect(getPresetDates(week, range)).toEqual(["2026-12-21", "2026-12-27"]);
    expect(getPresetDates(week, { ...range, max: "2026-12-25" })).toBeNull();
    expect(getPresetDates(week, { ...range, maxDays: 5 })).toBeNull();
    expect(getPresetDates({ label: "None", value: null })).toBeNull();
    expect(isPresetActive(week, ["2026-12-21", "2026-12-27"], range)).toBe(true);
  });

  it("opens from the keyboard and fills forms", () => {
    expect(opensDatePicker({ key: "ArrowDown" }, true)).toBe(true);
    expect(opensDatePicker({ key: "Enter" }, true)).toBe(false);
    expect(opensDatePicker({ key: "Enter" }, false)).toBe(true);
    expect(getDatePickerFormValues("range", ["2026-12-21", "2026-12-21"])).toEqual({
      values: ["2026-12-21"],
      end: "2026-12-21",
    });
    expect(getDatePickerFormValues("single", [])).toEqual({ values: [], end: null });
  });
});
