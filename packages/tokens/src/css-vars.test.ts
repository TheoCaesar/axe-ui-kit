import { describe, expect, it } from "vitest";
import { cssVar, toCssVariables } from "./css-vars";

describe("toCssVariables", () => {
  it("prefixes and flattens groups", () => {
    expect(toCssVariables({ color: { primary: "red" }, space: { "1": "4px" } })).toEqual([
      "--axe-color-primary: red;",
      "--axe-space-1: 4px;",
    ]);
  });
});

describe("cssVar", () => {
  it("references a token", () => {
    expect(cssVar("color", "primary")).toBe("var(--axe-color-primary)");
  });
});
