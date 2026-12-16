import { describe, expect, it } from "vitest";
import { getSpinnerAttributes, getSpinnerClassName } from "./spinner";

describe("spinner", () => {
  it("builds classes, leaving out defaults", () => {
    expect(getSpinnerClassName()).toBe("axe-spinner axe-spinner--md axe-spinner--primary");
    expect(getSpinnerClassName({ size: "xl", color: "current", thickness: "thick", speed: "slow" })).toBe(
      "axe-spinner axe-spinner--xl axe-spinner--current axe-spinner--thick axe-spinner--slow",
    );
  });

  it("is a status with a label, decorative without", () => {
    expect(getSpinnerAttributes("Loading")).toEqual({ role: "status" });
    expect(getSpinnerAttributes(null)).toEqual({ "aria-hidden": "true" });
  });
});
