import { describe, expect, it } from "vitest";
import { getRovingMove } from "../utils/roving-focus";
import {
  getToggleClassName,
  getToggleGroupAttributes,
  getToggleGroupClassName,
  getToggleItemAttributes,
  toggleGroupValue,
} from "./toggle-group";

describe("toggleGroupValue", () => {
  it("replaces or clears a single choice", () => {
    expect(toggleGroupValue(["a"], "b")).toEqual(["b"]);
    expect(toggleGroupValue(["a"], "a")).toEqual([]);
  });

  it("adds and removes with several", () => {
    expect(toggleGroupValue(["a"], "b", { selection: "multiple" })).toEqual(["a", "b"]);
    expect(toggleGroupValue(["a", "b"], "a", { selection: "multiple" })).toEqual(["b"]);
  });

  it("keeps the last one with allowEmpty: false", () => {
    const value = ["a"];
    expect(toggleGroupValue(value, "a", { allowEmpty: false })).toBe(value);
    expect(toggleGroupValue(value, "a", { allowEmpty: false, selection: "multiple" })).toBe(value);
  });
});

describe("roles", () => {
  it("is a radio group when exactly one is on", () => {
    const options = { allowEmpty: false } as const;
    expect(getToggleGroupAttributes(options).role).toBe("radiogroup");
    expect(getToggleItemAttributes(true, options)).toMatchObject({ role: "radio", "aria-checked": "true" });
  });

  it("is a group of pressed buttons in all other cases", () => {
    expect(getToggleGroupAttributes().role).toBe("group");
    expect(getToggleGroupAttributes({ allowEmpty: false, selection: "multiple" }).role).toBe("group");
    expect(getToggleItemAttributes(false)).toMatchObject({ "aria-pressed": "false", "data-state": "off" });
  });
});

it("builds class names", () => {
  expect(getToggleClassName({ variant: "outline" })).toBe(
    "nexa-toggle nexa-toggle--outline nexa-toggle--md nexa-toggle--neutral",
  );
  expect(getToggleGroupClassName({ variant: "segmented", fullWidth: true })).toBe(
    "nexa-toggle-group nexa-toggle-group--segmented nexa-toggle-group--horizontal nexa-toggle-group--full-width",
  );
});

describe("getRovingMove", () => {
  it("follows the orientation and the reading direction", () => {
    expect(getRovingMove("ArrowRight")).toBe(1);
    expect(getRovingMove("ArrowRight", "horizontal", true)).toBe(-1);
    expect(getRovingMove("ArrowDown")).toBeNull();
    expect(getRovingMove("ArrowDown", "vertical")).toBe(1);
    expect(getRovingMove("ArrowLeft", "both")).toBe(-1);
    expect(getRovingMove("End")).toBe("last");
    expect(getRovingMove("a")).toBeNull();
  });
});
