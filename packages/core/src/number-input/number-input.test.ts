import { describe, expect, it, vi } from "vitest";
import {
  attachNumberWheel,
  attachStepButton,
  canStepNumber,
  clampNumber,
  commitNumberText,
  formatNumber,
  getNumberInputAttributes,
  getNumberInputKeyAction,
  parseNumber,
  stepNumber,
} from "./number-input";

const press = (key: string, shiftKey = false) => ({ key, shiftKey, ctrlKey: false, metaKey: false });

describe("stepping", () => {
  it("adds and takes away without rounding mistakes", () => {
    expect(stepNumber(1, 1)).toBe(2);
    expect(stepNumber(0.1, 1, { step: 0.2 })).toBe(0.2);
    expect(stepNumber(0.2, 1, { step: 0.1 })).toBe(0.3);
    expect(stepNumber(5, 1, {}, true)).toBe(10);
    expect(stepNumber(10, 1, { largeStep: 25 }, true)).toBe(25);
  });

  it("lands on whole steps, counted from the minimum", () => {
    expect(stepNumber(7, 1, { step: 5 })).toBe(10);
    expect(stepNumber(7, -1, { step: 5 })).toBe(5);
    expect(stepNumber(3, 1, { min: 1, step: 5 })).toBe(6);
    expect(stepNumber(-7, 1, { step: 5 })).toBe(-5);
  });

  it("stays inside the limits", () => {
    expect(stepNumber(9, 1, { max: 10, step: 5 })).toBe(10);
    expect(stepNumber(10, 1, { max: 10 })).toBe(10);
    // Outside already: never the wrong way.
    expect(stepNumber(12, 1, { max: 10 })).toBe(12);
    expect(stepNumber(12, -1, { max: 10 })).toBe(11);
    expect(canStepNumber(10, 1, { max: 10 })).toBe(false);
    expect(canStepNumber(10, -1, { max: 10 })).toBe(true);
    expect(canStepNumber(null, 1, { max: 10 })).toBe(true);
  });

  it("starts at 0, or the limit closest to it", () => {
    expect(stepNumber(null, 1)).toBe(0);
    expect(stepNumber(null, 1, { min: 5 })).toBe(5);
    expect(stepNumber(null, -1, { max: -3 })).toBe(-3);
  });

  it("rounds to the precision", () => {
    expect(clampNumber(1.2345, { precision: 2 })).toBe(1.23);
    expect(clampNumber(200, { max: 100 })).toBe(100);
  });
});

describe("reading and writing numbers", () => {
  it("reads what people type", () => {
    expect(parseNumber("1,250.50")).toBe(1250.5);
    expect(parseNumber("12 kg")).toBe(12);
    expect(parseNumber("-5")).toBe(-5);
    expect(parseNumber("−5")).toBe(-5);
    expect(parseNumber("$-3.20")).toBe(-3.2);
    expect(parseNumber("(5)")).toBe(-5);
    expect(parseNumber(".5")).toBe(0.5);
    expect(parseNumber("5.")).toBe(5);
    expect(parseNumber("1e3")).toBe(1000);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });

  it("follows the language", () => {
    expect(parseNumber("€ 1.250,50", { locale: "nl-NL" })).toBe(1250.5);
    expect(parseNumber("1 250,5", { locale: "fr-FR" })).toBe(1250.5);
    expect(parseNumber("١٢٣", { locale: "ar-EG" })).toBe(123);
    expect(formatNumber(1250.5, { locale: "nl-NL" })).toBe("1.250,5");
  });

  it("formats, and reads its own text back", () => {
    expect(formatNumber(null)).toBe("");
    expect(formatNumber(3, { precision: 2 })).toBe("3.00");
    expect(formatNumber(0.123456789)).toBe("0.123456789");
    const cases = [
      { value: -1234.5, rules: { format: { style: "currency", currency: "EUR" }, locale: "nl-NL" } },
      { value: -1234.5, rules: { format: { style: "currency", currency: "USD" } } },
      { value: 0.45, rules: { format: { style: "percent" } } },
      { value: 12, rules: { format: { style: "unit", unit: "kilometer" }, locale: "de-DE" } },
    ] as const;
    for (const { value, rules } of cases) expect(parseNumber(formatNumber(value, rules), rules)).toBe(value);
  });

  it("puts nonsense back and keeps to the limits", () => {
    expect(commitNumberText("  ")).toEqual({ ignore: false, value: null });
    expect(commitNumberText("abc")).toEqual({ ignore: true });
    expect(commitNumberText("500", { max: 100 })).toEqual({ ignore: false, value: 100 });
  });
});

describe("keys, wheel and buttons", () => {
  it("knows the keys of a spin button", () => {
    expect(getNumberInputKeyAction(press("ArrowUp"))).toEqual({ type: "step", direction: 1, large: false });
    expect(getNumberInputKeyAction(press("ArrowDown", true))).toEqual({
      type: "step",
      direction: -1,
      large: true,
    });
    expect(getNumberInputKeyAction(press("PageUp"))).toEqual({ type: "step", direction: 1, large: true });
    expect(getNumberInputKeyAction(press("Home"))).toBeNull();
    expect(getNumberInputKeyAction(press("Home"), { min: 1 })).toEqual({ type: "limit", limit: "min" });
    expect(getNumberInputKeyAction(press("Home", true), { min: 1 })).toBeNull();
    expect(getNumberInputKeyAction(press("5"))).toBeNull();
  });

  it("says the number as it is written", () => {
    const rules = { min: 0, format: { style: "currency", currency: "USD" } } as const;
    expect(getNumberInputAttributes(5, rules)).toMatchObject({
      role: "spinbutton",
      inputMode: "decimal",
      "aria-valuenow": 5,
      "aria-valuetext": "$5.00",
    });
    expect(getNumberInputAttributes(null).inputMode).toBe("text");
  });

  it("keeps stepping while a button is held, and not once more afterwards", () => {
    vi.useFakeTimers();
    const button = new EventTarget();
    let left = 3;
    const step = vi.fn(() => --left > 0);
    const detach = attachStepButton(button, step);
    const fire = (type: string) =>
      button.dispatchEvent(
        Object.assign(new Event(type, { cancelable: true }), { button: 0, pointerType: "mouse" }),
      );
    fire("click");
    expect(step).toHaveBeenCalledTimes(1);
    fire("pointerdown");
    vi.advanceTimersByTime(399);
    expect(step).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000);
    // It stopped at the limit.
    expect(step).toHaveBeenCalledTimes(3);
    fire("pointerup");
    fire("click");
    expect(step).toHaveBeenCalledTimes(3);
    detach();
    fire("click");
    expect(step).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });

  it("steps with the wheel only when that is on", () => {
    const input = new EventTarget();
    const step = vi.fn();
    let enabled = false;
    attachNumberWheel(input, { isEnabled: () => enabled, step });
    const wheel = (deltaY: number, ctrlKey = false) => {
      const event = Object.assign(new Event("wheel", { cancelable: true }), { deltaY, ctrlKey });
      input.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(10)).toBe(false);
    enabled = true;
    expect(wheel(10)).toBe(true);
    expect(wheel(-10, true)).toBe(false);
    wheel(-10);
    expect(step.mock.calls).toEqual([[-1], [1]]);
  });
});
