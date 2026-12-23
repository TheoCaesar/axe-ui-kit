import { describe, expect, it } from "vitest";
import { getSpinnerAttributes, getSpinnerClassName } from "./spinner";

describe("spinner", () => {
  it("builds classes, leaving out defaults", () => {
    expect(getSpinnerClassName()).toBe("nexa-spinner nexa-spinner--md nexa-spinner--primary");
    expect(getSpinnerClassName({ size: "xl", color: "current", thickness: "thick", speed: "slow" })).toBe(
      "nexa-spinner nexa-spinner--xl nexa-spinner--current nexa-spinner--thick nexa-spinner--slow",
    );
  });

  it("is a status with a label, decorative without", () => {
    expect(getSpinnerAttributes("Loading")).toEqual({ role: "status" });
    expect(getSpinnerAttributes(null)).toEqual({ "aria-hidden": "true" });
  });
});
