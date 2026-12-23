import { describe, expect, it } from "vitest";
import { getCardClassName, getCardFooterClassName } from "./card";

describe("getCardClassName", () => {
  it("builds BEM classes from the defaults and the options", () => {
    expect(getCardClassName()).toBe("nexa-card nexa-card--outline nexa-card--md nexa-card--vertical");
    expect(
      getCardClassName({
        variant: "elevated",
        size: "lg",
        orientation: "horizontal",
        divided: true,
        selected: true,
      }),
    ).toBe(
      "nexa-card nexa-card--elevated nexa-card--lg nexa-card--horizontal nexa-card--divided nexa-card--selected",
    );
  });

  it("treats undefined as not set", () => {
    expect(getCardClassName({ variant: undefined, size: undefined })).toBe(getCardClassName());
  });
});

describe("getCardFooterClassName", () => {
  it("says which side the buttons are on", () => {
    expect(getCardFooterClassName()).toBe("nexa-card__footer nexa-card__footer--start");
    expect(getCardFooterClassName("between")).toBe("nexa-card__footer nexa-card__footer--between");
  });
});
