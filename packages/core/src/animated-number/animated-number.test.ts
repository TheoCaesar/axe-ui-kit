import { afterEach, describe, expect, it, vi } from "vitest";
import { countTo, getNumberFormatter } from "./animated-number";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("animated number", () => {
  it("keeps the decimals of the value", () => {
    expect(getNumberFormatter(4.8, "en")(3)).toBe("3.0");
    expect(getNumberFormatter(12500, "en")(12500)).toBe("12,500");
    expect(getNumberFormatter(5, "en", { style: "currency", currency: "EUR" })(5)).toBe("€5.00");
  });

  it("counts to exactly the value", () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: () => void) => setTimeout(callback, 16));
    vi.stubGlobal("cancelAnimationFrame", clearTimeout);
    const steps: number[] = [];
    countTo({ from: 0, to: 100, duration: 200, onStep: (value) => steps.push(value) });
    vi.advanceTimersByTime(400);
    expect(steps[0]).toBe(0);
    expect(steps.at(-1)).toBe(100);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(steps.length).toBeGreaterThan(5);
  });

  it("jumps for people who want less movement", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const onStep = vi.fn();
    countTo({ from: 0, to: 100, onStep });
    expect(onStep.mock.calls).toEqual([[100]]);
  });
});
