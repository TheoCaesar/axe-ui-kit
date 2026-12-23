import { describe, expect, it } from "vitest";
import { DATE_RANGE_PRESETS, getDateRangePresets, resolveDatePresets } from "./date-range-picker";

// A Wednesday.
const today = "2026-12-23";

describe("ready-made periods", () => {
  it("works out every one", () => {
    const presets = getDateRangePresets(DATE_RANGE_PRESETS, { today, locale: "en-US" });
    const ranges = presets.map((preset) => {
      const value = (preset.value as () => { start: string; end: string })();
      return `${preset.label}: ${value.start} ${value.end}`;
    });
    expect(ranges).toEqual([
      "Today: 2026-12-23 2026-12-23",
      "Yesterday: 2026-12-22 2026-12-22",
      "Last 7 days: 2026-12-17 2026-12-23",
      "Last 30 days: 2026-11-24 2026-12-23",
      "This week: 2026-12-20 2026-12-26",
      "Last week: 2026-12-13 2026-12-19",
      "This month: 2026-12-01 2026-12-31",
      "Last month: 2026-11-01 2026-11-30",
      "This year: 2026-01-01 2026-12-31",
      "Next 7 days: 2026-12-23 2026-12-29",
      "Next 30 days: 2026-12-23 2027-01-21",
    ]);
  });

  it("starts the week where the language does", () => {
    const [week] = getDateRangePresets(["thisWeek"], { today, locale: "nl-NL" });
    expect((week!.value as () => unknown)()).toEqual({ start: "2026-12-21", end: "2026-12-27" });
  });

  it("mixes names with your own, and translates", () => {
    const own = { label: "Q1", value: { start: "2026-01-01", end: "2026-03-31" } };
    const presets = resolveDatePresets(["today", own], { today, labels: { today: "Vandaag" } });
    expect(presets.map((preset) => preset.label)).toEqual(["Vandaag", "Q1"]);
    expect(presets[1]).toBe(own);
  });
});
