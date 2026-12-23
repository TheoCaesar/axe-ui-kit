import { describe, expect, it } from "vitest";
import {
  getSelectClassName,
  getSelectIds,
  getSelectKeyAction,
  getSelectText,
  getSelectTriggerAttributes,
  isSelectClearVisible,
} from "./select";

const key = (name: string, extra = {}) => ({
  key: name,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...extra,
});
const closed = { open: false, typing: false };
const open = { open: true, typing: false };

describe("getSelectKeyAction", () => {
  it("opens from the closed field", () => {
    for (const name of ["Enter", " ", "ArrowDown", "ArrowUp"])
      expect(getSelectKeyAction(key(name), closed)).toEqual({ type: "open", focus: "selected" });
    expect(getSelectKeyAction(key("End"), closed)).toEqual({ type: "open", focus: "last" });
    expect(getSelectKeyAction(key("Tab"), closed)).toBeNull();
  });
  it("moves, chooses and leaves while open", () => {
    expect(getSelectKeyAction(key("ArrowDown"), open)).toEqual({ type: "move", move: "next" });
    expect(getSelectKeyAction(key("PageUp"), open)).toEqual({ type: "move", move: "pageUp" });
    expect(getSelectKeyAction(key("Home"), open)).toEqual({ type: "move", move: "first" });
    expect(getSelectKeyAction(key("Enter"), open)).toEqual({ type: "choose" });
    expect(getSelectKeyAction(key("ArrowUp", { altKey: true }), open)).toEqual({ type: "choose" });
    expect(getSelectKeyAction(key("Tab"), open)).toEqual({ type: "leave" });
    expect(getSelectKeyAction(key("Escape"), open)).toBeNull();
  });
  it("treats letters as a search, and Space too while typing", () => {
    expect(getSelectKeyAction(key("n"), closed)).toEqual({ type: "search", char: "n" });
    expect(getSelectKeyAction(key(" "), { open: true, typing: true })).toEqual({ type: "search", char: " " });
    expect(getSelectKeyAction(key("c", { ctrlKey: true }), open)).toBeNull();
  });
});

describe("select field", () => {
  const ids = getSelectIds("s");
  it("describes the open list to screen readers", () => {
    const attrs = getSelectTriggerAttributes({ required: true }, "s", ids, { open: true, activeIndex: 2 });
    expect(attrs).toMatchObject({
      role: "combobox",
      "aria-expanded": "true",
      "aria-controls": "s-listbox",
      "aria-activedescendant": "s-option-2",
      "aria-required": "true",
      tabIndex: 0,
    });
    const off = getSelectTriggerAttributes({ disabled: true }, "s", ids, { open: false, activeIndex: 2 });
    expect(off["aria-activedescendant"]).toBeUndefined();
    expect(off.tabIndex).toBeUndefined();
  });
  it("has text, clear button and classes", () => {
    expect(getSelectText(["Red", "Green", "Blue"], 2)).toBe("Red, Green & 1 more");
    expect(getSelectText(["Red", "Green", "Blue"], 1, (count) => `en nog ${count}`)).toBe("Red en nog 2");
    expect(getSelectText(["Red", "Green"], 2)).toBe("Red, Green");
    expect(isSelectClearVisible({ clearable: true }, ["a"])).toBe(true);
    expect(isSelectClearVisible({ clearable: true, readOnly: true }, ["a"])).toBe(false);
    expect(getSelectClassName({ size: "sm" })).toBe(
      "nexa-input nexa-input--outline nexa-input--sm nexa-select",
    );
  });
});
