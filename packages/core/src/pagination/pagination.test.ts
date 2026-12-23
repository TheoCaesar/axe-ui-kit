import { describe, expect, it } from "vitest";
import {
  clampPage,
  getPageAfterResize,
  getPageCount,
  getPageRange,
  getPaginationClassName,
  getPaginationItems,
  getPaginationTarget,
  parsePageInput,
} from "./pagination";

const show = (page: number, count: number, options = {}) =>
  getPaginationItems(page, count, options)
    .map((item) => (typeof item === "number" ? item : "…"))
    .join(" ");

describe("getPaginationItems", () => {
  it("shows every page when they fit", () => {
    expect(show(1, 1)).toBe("1");
    expect(show(3, 7)).toBe("1 2 3 4 5 6 7");
  });
  it("adds ellipses and keeps the number of items constant", () => {
    expect(show(1, 12)).toBe("1 2 3 4 5 … 12");
    expect(show(4, 12)).toBe("1 2 3 4 5 … 12");
    expect(show(5, 12)).toBe("1 … 4 5 6 … 12");
    expect(show(9, 12)).toBe("1 … 8 9 10 11 12");
    expect(show(12, 12)).toBe("1 … 8 9 10 11 12");
    for (let page = 1; page <= 30; page++) expect(getPaginationItems(page, 30)).toHaveLength(7);
  });
  it("respects siblings and boundaries", () => {
    expect(show(10, 20, { siblings: 2 })).toBe("1 … 8 9 10 11 12 … 20");
    expect(show(10, 20, { siblings: 0 })).toBe("1 … 10 … 20");
    expect(show(10, 20, { boundaries: 2 })).toBe("1 2 … 9 10 11 … 19 20");
    expect(show(10, 20, { boundaries: 0 })).toBe("… 9 10 11 …");
  });
});

describe("alignment", () => {
  it("adds a class for every place but the start", () => {
    expect(getPaginationClassName()).toBe("nexa-pagination nexa-pagination--ghost nexa-pagination--md");
    expect(getPaginationClassName({ align: "split" })).toContain("nexa-pagination--split");
  });
});

describe("page maths", () => {
  it("counts and clamps pages", () => {
    expect(getPageCount(97, 10)).toBe(10);
    expect(getPageCount(0, 10)).toBe(1);
    expect(clampPage(99, 10)).toBe(10);
    expect(clampPage(-1, 10)).toBe(1);
    expect(clampPage(Number.NaN, 10)).toBe(1);
  });
  it("knows the rows of a page", () => {
    expect(getPageRange(2, 10, 97)).toEqual({ from: 11, to: 20 });
    expect(getPageRange(10, 10, 97)).toEqual({ from: 91, to: 97 });
    expect(getPageRange(1, 10, 0)).toEqual({ from: 0, to: 0 });
  });
  it("keeps the first row in view when the page size changes", () => {
    expect(getPageAfterResize(5, 10, 25)).toBe(2); // row 41 is on page 2 of 25
    expect(getPageAfterResize(2, 25, 10)).toBe(3); // row 26 is on page 3 of 10
  });
  it("finds the target of the arrow buttons", () => {
    expect(getPaginationTarget("previous", 1, 5)).toBeNull();
    expect(getPaginationTarget("first", 1, 5)).toBeNull();
    expect(getPaginationTarget("next", 1, 5)).toBe(2);
    expect(getPaginationTarget("last", 5, 5)).toBeNull();
  });
  it("reads a typed page number", () => {
    expect(parsePageInput("3", 5)).toBe(3);
    expect(parsePageInput("50", 5)).toBe(5);
    expect(parsePageInput(" ", 5)).toBeNull();
    expect(parsePageInput("x", 5)).toBeNull();
  });
});
