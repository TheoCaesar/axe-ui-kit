import { describe, expect, it, vi } from "vitest";
import {
  attachSliderDrag,
  getClosestSliderThumb,
  getSliderClassName,
  getSliderKeyValue,
  getSliderMarks,
  getSliderPointerValue,
  getSliderPosition,
  getSliderRangeAttributes,
  getSliderThumbAttributes,
  getSliderThumbLabel,
  moveSliderThumb,
  snapSliderValue,
  toSliderValues,
  type SliderOptions,
} from "./slider";

const key = (name: string, init = {}) => ({
  key: name,
  shiftKey: false,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...init,
});

describe("slider", () => {
  it("builds class names", () => {
    expect(getSliderClassName()).toBe(
      "nexa-slider nexa-slider--md nexa-slider--primary nexa-slider--bubble-auto",
    );
    expect(getSliderClassName({ vertical: true, marks: [{ value: 1, label: "One" }] })).toContain(
      "nexa-slider--vertical nexa-slider--labelled",
    );
  });

  it("turns any value into a sorted list within bounds", () => {
    expect(toSliderValues(undefined, { min: 5 })).toEqual([5]);
    expect(toSliderValues(120)).toEqual([100]);
    expect(toSliderValues([80, -3])).toEqual([0, 80]);
    expect(toSliderValues(Number.NaN)).toEqual([0]);
  });

  it("snaps to steps without rounding errors", () => {
    expect(snapSliderValue(0.31, { max: 1, step: 0.1 })).toBe(0.3);
    expect(snapSliderValue(7, { min: 1, step: 5 })).toBe(6);
    expect(snapSliderValue(0.0000012, { max: 1, step: 1e-6 })).toBe(0.000001);
    expect(snapSliderValue(99, { max: 95, step: 10 })).toBe(95);
    const marks = [{ value: 0 }, { value: 25 }, { value: 100 }];
    expect(snapSliderValue(40, { step: null, marks })).toBe(25);
  });

  it("places thumbs, the filled part and marks", () => {
    expect(getSliderPosition(25)).toBe(25);
    expect(getSliderPosition(25, { reversed: true })).toBe(75);
    expect(getSliderPosition(5, { min: 5, max: 5 })).toBe(0);
    const style = (values: number[], options?: SliderOptions) =>
      Object.values(getSliderRangeAttributes(values, options).style);
    expect(style([40])).toEqual(["0%", "40%"]);
    expect(style([20, 60])).toEqual(["20%", "40%"]);
    expect(style([40], { reversed: true })).toEqual(["60%", "40%"]);
    expect(style([-25], { min: -50, max: 50, origin: 0 })).toEqual(["25%", "25%"]);
    expect(style([40], { track: "none" })).toEqual(["0%", "0%"]);
    const active = (options: SliderOptions) => getSliderMarks([50], options).map((m) => m.active);
    expect(active({ marks: true, step: 25 })).toEqual([true, true, true, false, false]);
    expect(active({ marks: true, step: 50, track: "inverted" })).toEqual([false, false, true]);
    expect(getSliderMarks([0], { marks: true, step: 0.1 })).toEqual([]); // far too many
  });

  it("keeps thumbs in order and apart", () => {
    expect(moveSliderThumb([20, 60], 0, 80)).toEqual([60, 60]);
    expect(moveSliderThumb([20, 60], 0, 80, { minDistance: 10 })).toEqual([50, 60]);
    const values = [20, 60];
    expect(moveSliderThumb(values, 1, 60.2)).toBe(values);
  });

  it("finds the thumb to move", () => {
    expect(getClosestSliderThumb([20, 60], 30)).toBe(0);
    expect(getClosestSliderThumb([20, 60], 50)).toBe(1);
    expect(getClosestSliderThumb([50, 50], 70)).toBe(1);
    expect(getClosestSliderThumb([50, 50], 30)).toBe(0);
  });

  it("handles the keyboard", () => {
    expect(getSliderKeyValue(key("ArrowRight"), 50)).toBe(51);
    expect(getSliderKeyValue(key("ArrowRight"), 50, {}, true)).toBe(49);
    expect(getSliderKeyValue(key("ArrowRight"), 50, { reversed: true }, true)).toBe(51);
    expect(getSliderKeyValue(key("ArrowUp"), 50, { reversed: true })).toBe(51);
    expect(getSliderKeyValue(key("ArrowUp"), 50, { reversed: true, vertical: true })).toBe(49);
    expect(getSliderKeyValue(key("ArrowLeft", { shiftKey: true }), 50)).toBe(40);
    expect(getSliderKeyValue(key("PageUp"), 50, { largeStep: 25 })).toBe(75);
    expect(getSliderKeyValue(key("Home"), 50)).toBe(0);
    expect(getSliderKeyValue(key("End"), 50)).toBe(100);
    expect(getSliderKeyValue(key("a"), 50)).toBeNull();
    expect(getSliderKeyValue(key("ArrowLeft", { altKey: true }), 50)).toBeNull();
    const marks = [{ value: 0 }, { value: 25 }, { value: 100 }];
    expect(getSliderKeyValue(key("ArrowRight"), 25, { step: null, marks })).toBe(100);
    expect(getSliderKeyValue(key("ArrowRight"), 100, { step: null, marks })).toBe(100);
  });

  it("names and describes each thumb", () => {
    expect(getSliderThumbLabel(0, 1)).toBeUndefined();
    expect(getSliderThumbLabel(1, 2)).toBe("Maximum");
    expect(getSliderThumbLabel(1, 2, ["From", "To"])).toBe("To");
    const attrs = getSliderThumbAttributes({ invalid: true }, "s", [20, 60], 1, {
      label: true,
      thumbLabel: "Maximum",
      valueText: "€60",
      helperText: true,
      errorText: true,
    });
    expect(attrs).toMatchObject({
      "aria-valuemin": 20,
      "aria-valuemax": 100,
      "aria-valuenow": 60,
      "aria-valuetext": "€60",
      "aria-labelledby": "s-label s-thumb-1",
      "aria-describedby": "s-error",
      "aria-invalid": "true",
    });
  });

  it("reads a value from the pointer", () => {
    const rail = { left: 100, top: 0, width: 200, height: 200 };
    const at = (clientX: number, clientY = 0) => ({ clientX, clientY });
    expect(getSliderPointerValue(at(150), rail)).toBe(25);
    expect(getSliderPointerValue(at(150), rail, {}, true)).toBe(75);
    expect(getSliderPointerValue(at(999), rail)).toBe(100);
    expect(getSliderPointerValue(at(0, 50), rail, { vertical: true })).toBe(75);
  });

  describe("dragging", () => {
    function setup(values: number[], options: SliderOptions = {}) {
      const listeners = new Map<string, (event: unknown) => void>();
      const config = {
        getState: () => ({ values, options, rtl: false, rail: { left: 0, top: 0, width: 100, height: 0 } }),
        getThumbIndex: (target: unknown) => (typeof target === "number" ? target : -1),
        onActive: vi.fn(),
        onChange: vi.fn(),
        onCommit: vi.fn(),
      };
      attachSliderDrag(
        {
          addEventListener: (type, listener) => void listeners.set(type, listener),
          removeEventListener: (type) => void listeners.delete(type),
        },
        config,
      );
      const fire = (type: string, clientX: number, target: unknown = null) =>
        listeners.get(type)!({ pointerId: 1, isPrimary: true, button: 0, clientX, clientY: 0, target });
      return { ...config, fire };
    }

    it("moves the nearest thumb and commits at the end", () => {
      const { fire, onActive, onChange, onCommit } = setup([20, 60]);
      fire("pointerdown", 30);
      expect(onActive).toHaveBeenLastCalledWith(0);
      expect(onChange).toHaveBeenLastCalledWith([30, 60]);
      fire("pointermove", 90);
      expect(onChange).toHaveBeenLastCalledWith([60, 60]);
      expect(onCommit).not.toHaveBeenCalled();
      fire("pointerup", 90);
      expect(onCommit).toHaveBeenCalledWith([60, 60]);
      expect(onActive).toHaveBeenLastCalledWith(null);
    });

    it("doesn't jump when a thumb is grabbed off-centre", () => {
      const { fire, onChange } = setup([50]);
      fire("pointerdown", 53, 0);
      expect(onChange).not.toHaveBeenCalled();
      fire("pointermove", 58);
      expect(onChange).toHaveBeenLastCalledWith([55]);
    });

    it("picks the thumb that can move when they are stacked", () => {
      const { fire, onChange } = setup([50, 50]);
      fire("pointerdown", 50, 1);
      fire("pointermove", 40);
      expect(onChange).toHaveBeenLastCalledWith([40, 50]);
    });

    it("undoes a cancelled drag, and does nothing while locked", () => {
      const cancelled = setup([50]);
      cancelled.fire("pointerdown", 70);
      cancelled.fire("pointercancel", 70);
      expect(cancelled.onChange).toHaveBeenLastCalledWith([50]);
      expect(cancelled.onCommit).not.toHaveBeenCalled();
      const locked = setup([50], { readOnly: true });
      locked.fire("pointerdown", 70);
      expect(locked.onChange).not.toHaveBeenCalled();
    });
  });
});
