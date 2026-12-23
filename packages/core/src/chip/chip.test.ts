import { describe, expect, it } from "vitest";
import {
  getChipClassName,
  getChipGroupClassName,
  getChipIds,
  getChipRemoveAttributes,
  isChipRemoveKey,
  toggleChipValue,
} from "./chip";

describe("getChipClassName", () => {
  it("builds BEM classes for the options and the state", () => {
    expect(getChipClassName()).toBe(
      "nexa-chip nexa-chip--subtle nexa-chip--neutral nexa-chip--md nexa-chip--pill",
    );
    expect(
      getChipClassName(
        { variant: "outline", color: "info", size: "sm", shape: "rounded", disabled: true },
        { interactive: true, selected: true, removable: true },
      ),
    ).toBe(
      "nexa-chip nexa-chip--outline nexa-chip--info nexa-chip--sm nexa-chip--rounded nexa-chip--interactive nexa-chip--selected nexa-chip--removable nexa-chip--disabled",
    );
  });
});

describe("removing", () => {
  it("names the button after itself and the label", () => {
    expect(getChipRemoveAttributes(getChipIds("c1"), "Remove")).toEqual({
      type: "button",
      id: "c1-remove",
      "aria-label": "Remove",
      "aria-labelledby": "c1-remove c1-label",
      disabled: false,
    });
  });

  it("knows the keys", () => {
    expect(isChipRemoveKey("Delete")).toBe(true);
    expect(isChipRemoveKey("Backspace")).toBe(true);
    expect(isChipRemoveKey("Enter")).toBe(false);
  });
});

describe("toggleChipValue", () => {
  it("does nothing without a selection", () => {
    const value = ["a"];
    expect(toggleChipValue(value, "b")).toBe(value);
  });

  it("replaces the choice in a single selection", () => {
    expect(toggleChipValue(["a"], "b", { selection: "single" })).toEqual(["b"]);
    expect(toggleChipValue(["a"], "a", { selection: "single" })).toEqual([]);
  });

  it("adds and removes in a multiple selection", () => {
    expect(toggleChipValue(["a"], "b", { selection: "multiple" })).toEqual(["a", "b"]);
    expect(toggleChipValue(["a", "b"], "a", { selection: "multiple" })).toEqual(["b"]);
  });

  it("keeps the last one with allowEmpty: false", () => {
    const value = ["a"];
    expect(toggleChipValue(value, "a", { selection: "single", allowEmpty: false })).toBe(value);
    expect(toggleChipValue(["a", "b"], "a", { selection: "multiple", allowEmpty: false })).toEqual(["b"]);
  });
});

describe("getChipGroupClassName", () => {
  it("wraps or scrolls", () => {
    expect(getChipGroupClassName()).toBe("nexa-chip-group nexa-chip-group--wrap");
    expect(getChipGroupClassName({ overflow: "scroll" })).toBe("nexa-chip-group nexa-chip-group--scroll");
  });
});
