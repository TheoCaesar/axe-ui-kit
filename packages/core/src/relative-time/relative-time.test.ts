import { afterEach, describe, expect, it, vi } from "vitest";
import { getExactTime, getMachineTime, getRelativeTime, watchRelativeTime } from "./relative-time";

const now = new Date("2026-08-12T12:00:00Z").getTime();
const MINUTE = 60_000;
const text = (offset: number, options = {}) =>
  getRelativeTime(now + offset, now, { locale: "en", ...options });

afterEach(() => vi.useRealTimers());

describe("getRelativeTime", () => {
  it.each([
    [-5_000, "now"],
    [-MINUTE, "1 minute ago"],
    [-59 * MINUTE, "59 minutes ago"],
    [-60 * MINUTE, "1 hour ago"],
    [-26 * 60 * MINUTE, "yesterday"],
    [3 * 24 * 60 * MINUTE, "in 3 days"],
    [-8 * 24 * 60 * MINUTE, "last week"],
    [-40 * 24 * 60 * MINUTE, "last month"],
    [-800 * 24 * 60 * MINUTE, "2 years ago"],
  ])("%d ms is %s", (offset, expected) => {
    expect(text(offset)).toBe(expected);
  });

  it("knows other lengths, languages and dates", () => {
    expect(text(-5 * MINUTE, { format: "narrow" })).toBe("5m ago");
    expect(text(-5 * MINUTE, { locale: "nl" })).toBe("5 minuten geleden");
    expect(text(-10 * 24 * 60 * MINUTE, { absoluteAfter: 7 })).toBe("Aug 2, 2026");
  });

  it("does not break on a date that isn't one", () => {
    expect(getRelativeTime("nonsense", now)).toBe("");
    expect(getExactTime("nonsense")).toBe("");
    expect(getMachineTime("nonsense")).toBeUndefined();
    expect(getMachineTime(now)).toBe("2026-08-12T12:00:00.000Z");
  });
});

it("keeps itself up to date", () => {
  vi.useFakeTimers();
  const onChange = vi.fn();
  const stop = watchRelativeTime(Date.now(), onChange);
  vi.advanceTimersByTime(MINUTE);
  expect(onChange).toHaveBeenCalledTimes(4);
  stop();
  vi.advanceTimersByTime(MINUTE);
  expect(onChange).toHaveBeenCalledTimes(4);
});
