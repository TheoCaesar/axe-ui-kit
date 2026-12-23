import { describe, expect, it } from "vitest";
import { cssVar, toCssVariables } from "./css-vars";

describe("toCssVariables", () => {
  it("prefixes and flattens groups", () => {
    expect(toCssVariables({ color: { primary: "red" }, space: { "1": "4px" } })).toEqual([
      "--nexa-color-primary: red;",
      "--nexa-space-1: 4px;",
    ]);
  });
});

describe("cssVar", () => {
  it("references a token", () => {
    expect(cssVar("color", "primary")).toBe("var(--nexa-color-primary)");
  });
});
