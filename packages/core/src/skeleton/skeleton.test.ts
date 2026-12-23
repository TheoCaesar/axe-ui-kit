import { describe, expect, it } from "vitest";
import { getSkeletonClassName, getSkeletonLineWidths, getSkeletonStyle, toCssSize } from "./skeleton";

describe("getSkeletonClassName", () => {
  it("builds classes, leaving out animation none", () => {
    expect(getSkeletonClassName()).toBe("nexa-skeleton nexa-skeleton--text nexa-skeleton--pulse");
    expect(getSkeletonClassName({ variant: "circular", animation: "wave" })).toBe(
      "nexa-skeleton nexa-skeleton--circular nexa-skeleton--wave",
    );
    expect(getSkeletonClassName({ variant: "rounded", animation: "none" }, true)).toBe(
      "nexa-skeleton nexa-skeleton--rounded nexa-skeleton--has-children",
    );
  });
});

describe("sizes", () => {
  it("turns numbers into pixels", () => {
    expect(toCssSize(40)).toBe("40px");
    expect(toCssSize("50%")).toBe("50%");
    expect(toCssSize(undefined)).toBeUndefined();
    expect(toCssSize("")).toBeUndefined();
  });

  it("keeps circles round when only one side is given", () => {
    expect(getSkeletonStyle({ variant: "circular" }, 48)).toEqual({ width: "48px", height: "48px" });
    expect(getSkeletonStyle({ variant: "circular" }, null, "3rem")).toEqual({
      width: "3rem",
      height: "3rem",
    });
    expect(getSkeletonStyle({ variant: "rectangular" }, "100%")).toEqual({ width: "100%" });
    expect(getSkeletonStyle({})).toEqual({});
  });

  it("makes the last line of a paragraph shorter", () => {
    expect(getSkeletonLineWidths(3)).toEqual(["100%", "100%", "60%"]);
    expect(getSkeletonLineWidths(1)).toEqual(["100%"]);
    expect(getSkeletonLineWidths(0)).toEqual(["100%"]);
    expect(getSkeletonLineWidths(2, "40%")).toEqual(["100%", "40%"]);
  });
});
