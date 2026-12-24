import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCountdownClassName, getCountdownParts, getSecondsLeft, runCountdown } from "./countdown";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("countdown", () => {
  it("splits the time over the units", () => {
    const parts = getCountdownParts(93_784, undefined, { locale: "en" });
    expect(parts.map((p) => `${p.text} ${p.label}`)).toEqual([
      "01 day",
      "02 hours",
      "03 minutes",
      "04 seconds",
    ]);
    const short = getCountdownParts(93_784, ["hour", "minute"], { locale: "en", variant: "text" });
    expect(short.map((p) => p.text + p.label)).toEqual(["26h", "03m"]);
    expect(getCountdownClassName()).toBe("nexa-countdown nexa-countdown--boxes nexa-countdown--md");
  });

  it("never goes below zero", () => {
    expect(getSecondsLeft(1000, 5000)).toBe(0);
    expect(getSecondsLeft("nonsense")).toBe(0);
  });

  it("ticks every second and tells when it is done", () => {
    const [onTick, onComplete] = [vi.fn(), vi.fn()];
    runCountdown(Date.now() + 2500, onTick, onComplete);
    vi.advanceTimersByTime(10_000);
    expect(onTick.mock.calls.flat()).toEqual([3, 2, 1, 0]);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("does not celebrate a moment that was already over", () => {
    const onComplete = vi.fn();
    runCountdown(Date.now() - 1000, () => {}, onComplete);
    vi.advanceTimersByTime(5000);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
