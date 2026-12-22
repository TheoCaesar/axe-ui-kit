import { describe, expect, it } from "vitest";
import {
  COMBOBOX_CREATE_VALUE,
  filterOptions,
  getComboboxItems,
  getComboboxKeyAction,
  splitMatch,
} from "./combobox";

const cities = [
  { value: "sp", label: "São Paulo" },
  { value: "os", label: "Oslo" },
  { value: "am", label: "Amsterdam", keywords: ["Mokum"] },
];
const values = (items: ReadonlyArray<{ value: string }>) => items.map((i) => i.value);

describe("filterOptions", () => {
  it("ignores case and accents, and searches keywords", () => {
    expect(values(filterOptions(cities, "SAO"))).toEqual(["sp"]);
    expect(values(filterOptions(cities, "mok"))).toEqual(["am"]);
    expect(values(filterOptions(cities, "s"))).toEqual(["sp", "os", "am"]);
    expect(values(filterOptions(cities, "o", "startsWith"))).toEqual(["os"]);
  });
  it("takes a custom test, or false for no filtering", () => {
    expect(values(filterOptions(cities, "x", (o) => o.value === "am"))).toEqual(["am"]);
    expect(filterOptions(cities, "x", false)).toBe(cities);
    expect(filterOptions(cities, " ")).toBe(cities);
  });
});

describe("getComboboxItems", () => {
  it("limits and hides chosen options", () => {
    expect(
      values(getComboboxItems({ options: cities, query: "", values: ["sp"], hideSelected: true })),
    ).toEqual(["os", "am"]);
    expect(getComboboxItems({ options: cities, query: "", values: [], limit: 2 })).toHaveLength(2);
  });
  it("offers to create text that doesn't exist yet", () => {
    const items = (query: string, chosen: string[] = []) =>
      getComboboxItems({ options: cities, query, values: chosen, creatable: true });
    expect(items("Ghent").at(-1)).toEqual({ value: COMBOBOX_CREATE_VALUE, label: "Create “Ghent”" });
    expect(values(items("oslo"))).toEqual(["os"]);
    expect(items("Ghent", ["Ghent"])).toEqual([]);
    expect(values(items(" "))).not.toContain(COMBOBOX_CREATE_VALUE);
  });
});

describe("splitMatch", () => {
  it("marks the matching part, also with accents", () => {
    expect(splitMatch("São Paulo", "ao p")).toEqual([
      { text: "S", match: false },
      { text: "ão P", match: true },
      { text: "aulo", match: false },
    ]);
    expect(splitMatch("Oslo", "x")).toEqual([{ text: "Oslo", match: false }]);
  });
});

describe("getComboboxKeyAction", () => {
  const press = (key: string, state = {}, event = {}) =>
    getComboboxKeyAction(
      { key, altKey: false, ctrlKey: false, metaKey: false, ...event },
      { open: true, activeIndex: 0, text: "", multiple: true, hasValue: true, clearable: true, ...state },
    );
  it("opens, moves and chooses", () => {
    expect(press("ArrowDown", { open: false })).toEqual({ type: "open", focus: "selected" });
    expect(press("ArrowDown")).toEqual({ type: "move", move: "next" });
    expect(press("Enter")).toEqual({ type: "choose" });
    expect(press("Enter", { activeIndex: -1 })).toBeNull();
    expect(press("Home")).toBeNull(); // moves the text cursor
  });
  it("removes the last chip and clears", () => {
    expect(press("Backspace")).toEqual({ type: "removeLast" });
    expect(press("Backspace", { text: "a" })).toBeNull();
    expect(press("Backspace", { multiple: false })).toBeNull();
    expect(press("Escape", { open: false })).toEqual({ type: "clear" });
  });
  it("does nothing while composing a character", () => {
    expect(press("Enter", {}, { isComposing: true })).toBeNull();
  });
});
