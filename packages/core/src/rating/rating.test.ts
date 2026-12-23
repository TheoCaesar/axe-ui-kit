import { describe, expect, it } from "vitest";
import { getRatingClassName, getRatingItems, getRatingLabel, isRatingClearKey } from "./rating";

describe("rating", () => {
  it("fills whole, half and part stars", () => {
    expect(getRatingItems(3.4).map((item) => item.fill)).toEqual([100, 100, 100, 40, 0]);
    expect(getRatingItems(null, { max: 3 }).map((item) => item.fill)).toEqual([0, 0, 0]);
    expect(getRatingItems(9).every((item) => item.fill === 100)).toBe(true);
  });

  it("gives one choice per star, or two with halves", () => {
    expect(getRatingItems(0, { max: 2 }).map((item) => item.choices)).toEqual([[1], [2]]);
    expect(getRatingItems(0, { max: 2, allowHalf: true }).map((item) => item.choices)).toEqual([
      [0.5, 1],
      [1.5, 2],
    ]);
  });

  it("has names, classes and keys", () => {
    expect(getRatingLabel(3.5, 5)).toBe("3.5 of 5");
    expect(getRatingClassName({ readOnly: true })).toBe(
      "nexa-rating nexa-rating--md nexa-rating--warning nexa-rating--readonly",
    );
    expect(["Delete", "Backspace", "0", "1"].map(isRatingClearKey)).toEqual([true, true, true, false]);
  });
});
