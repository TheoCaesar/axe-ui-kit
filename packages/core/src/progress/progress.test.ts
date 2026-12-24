import { describe, expect, it } from "vitest";
import {
  formatProgressPercent,
  getCircularProgressClassName,
  getCircularProgressDashOffset,
  getCircularProgressGeometry,
  getLinearProgressTransform,
  getProgressAttributes,
  getProgressClassName,
  getProgressPercent,
  isProgressIndeterminate,
} from "./progress";

describe("progress values", () => {
  it("computes a clamped percentage", () => {
    expect(getProgressPercent(40)).toBe(40);
    expect(getProgressPercent(3, 0, 12)).toBe(25);
    expect(getProgressPercent(150)).toBe(100);
    expect(getProgressPercent(-5)).toBe(0);
    expect(getProgressPercent(5, 10, 10)).toBe(0);
    expect(getProgressPercent(null)).toBe(0);
    expect(formatProgressPercent(33.333)).toBe("33%");
  });

  it("treats null, undefined and NaN as indeterminate", () => {
    expect(isProgressIndeterminate(null)).toBe(true);
    expect(isProgressIndeterminate(undefined)).toBe(true);
    expect(isProgressIndeterminate(Number.NaN)).toBe(true);
    expect(isProgressIndeterminate(0)).toBe(false);
  });
});

describe("getProgressAttributes", () => {
  it("describes a determinate bar", () => {
    expect(getProgressAttributes({ value: 3, max: 12 }, undefined, "lbl")).toEqual({
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 12,
      "aria-valuenow": 3,
      "aria-valuetext": "25%",
      "aria-labelledby": "lbl",
    });
    expect(getProgressAttributes({ value: 2, max: 5 }, "Step 2 of 5")["aria-valuetext"]).toBe("Step 2 of 5");
  });

  it("leaves out the value when indeterminate", () => {
    expect(getProgressAttributes({})).toEqual({
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-busy": "true",
    });
  });
});

describe("classes and geometry", () => {
  it("builds linear and circular classes", () => {
    expect(getProgressClassName({ value: 10 })).toBe(
      "nexa-progress nexa-progress--md nexa-progress--primary",
    );
    expect(getProgressClassName({ size: "lg", color: "success", striped: true, animated: true })).toBe(
      "nexa-progress nexa-progress--lg nexa-progress--success nexa-progress--indeterminate nexa-progress--striped nexa-progress--animated",
    );
    expect(getProgressClassName({ value: 1, animated: true })).not.toContain("animated");
    expect(getCircularProgressClassName({ value: null, size: "sm" })).toBe(
      "nexa-progress-circle nexa-progress-circle--sm nexa-progress-circle--primary nexa-progress-circle--indeterminate",
    );
  });

  it("slides the linear bar and offsets the circle's dash", () => {
    expect(getLinearProgressTransform(40)).toBe("translateX(-60%)");
    const g = getCircularProgressGeometry(4);
    expect(g).toMatchObject({ viewBox: "0 0 44 44", center: 22, radius: 20, strokeWidth: 4 });
    expect(g.circumference).toBeCloseTo(125.66, 2);
    expect(getCircularProgressDashOffset(25, 100)).toBe(75);
    expect(getCircularProgressDashOffset(100, 100)).toBe(0);
  });

  it("draws half a circle", () => {
    expect(getCircularProgressClassName({ value: 5 }, "half")).toContain("nexa-progress-circle--half");
    const g = getCircularProgressGeometry(4, "half");
    expect(g).toMatchObject({ viewBox: "0 0 44 24", radius: 20, transform: "rotate(180 22 22)" });
    expect(g.circumference).toBeCloseTo(62.83, 2);
    expect(getCircularProgressGeometry(4).dashArray).toBeUndefined();
  });
});
