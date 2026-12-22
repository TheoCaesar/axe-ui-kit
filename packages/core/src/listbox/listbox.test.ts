import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTypeahead,
  getInitialOptionIndex,
  getNextOptionIndex,
  groupOptions,
  scrollOptionIntoView,
  sortByGroup,
  toListboxValues,
  toggleListboxValue,
  type ListboxOption,
} from "./listbox";

const option = (value: string, extra: Partial<ListboxOption> = {}): ListboxOption => ({
  value,
  label: value,
  ...extra,
});

describe("grouping", () => {
  it("puts groups together and keeps running indexes", () => {
    const sorted = sortByGroup([
      option("apple", { group: "Fruit" }),
      option("leek", { group: "Vegetables" }),
      option("pear", { group: "Fruit" }),
    ]);
    expect(sorted.map((o) => o.value)).toEqual(["apple", "pear", "leek"]);
    const groups = groupOptions(sorted);
    expect(groups.map((g) => g.label)).toEqual(["Fruit", "Vegetables"]);
    expect(groups[1]!.items[0]!.index).toBe(2);
  });
});

describe("getNextOptionIndex", () => {
  const options = [
    option("a", { disabled: true }),
    option("b"),
    option("c", { disabled: true }),
    option("d"),
  ];
  it("skips disabled options and wraps", () => {
    expect(getNextOptionIndex(options, -1, "next")).toBe(1);
    expect(getNextOptionIndex(options, -1, "prev")).toBe(3);
    expect(getNextOptionIndex(options, 1, "next")).toBe(3);
    expect(getNextOptionIndex(options, 3, "next")).toBe(1);
    expect(getNextOptionIndex(options, 3, "next", false)).toBe(3);
    expect(getNextOptionIndex([], -1, "next")).toBe(-1);
  });
  it("moves by pages and stops at the ends", () => {
    const many = Array.from({ length: 25 }, (_, i) => option(String(i), { disabled: i === 24 || i === 10 }));
    expect(getNextOptionIndex(many, 0, "pageDown")).toBe(9);
    expect(getNextOptionIndex(many, 20, "pageDown")).toBe(23);
    expect(getNextOptionIndex(many, 5, "pageUp")).toBe(0);
    expect(getNextOptionIndex([], -1, "pageDown")).toBe(-1);
  });
  it("starts at the selected option", () => {
    expect(getInitialOptionIndex(options, ["d"])).toBe(3);
    expect(getInitialOptionIndex(options, ["a"])).toBe(1); // selected but disabled
    expect(getInitialOptionIndex(options, ["d"], "first")).toBe(1);
    expect(getInitialOptionIndex(options, [], "last")).toBe(3);
  });
});

describe("selection", () => {
  it("replaces, toggles and respects max", () => {
    const one = ["a"];
    expect(toggleListboxValue(one, "b")).toEqual(["b"]);
    expect(toggleListboxValue(one, "a")).toBe(one);
    expect(toggleListboxValue(one, "a", { multiple: true })).toEqual([]);
    expect(toggleListboxValue(one, "b", { multiple: true })).toEqual(["a", "b"]);
    expect(toggleListboxValue(one, "b", { multiple: true, max: 1 })).toBe(one);
  });
  it("normalises values", () => {
    expect(toListboxValues(null)).toEqual([]);
    expect(toListboxValues("a")).toEqual(["a"]);
    expect(toListboxValues(["a", "b"])).toEqual(["a", "b"]);
  });
});

describe("createTypeahead", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  it("joins quick letters into a word and starts over after a pause", () => {
    const options = ["Peach", "Pear", "Plum"].map((label) => option(label));
    options.push(option("Zebra", { disabled: true }));
    const typeahead = createTypeahead();
    expect(typeahead.isTyping()).toBe(false);
    expect(typeahead.type("p", options, -1)).toBe(0);
    expect(typeahead.type("l", options, 0)).toBe(2);
    expect(typeahead.isTyping()).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(typeahead.isTyping()).toBe(false);
    expect(typeahead.type("z", options, 0)).toBe(-1);
  });
});

describe("scrollOptionIntoView", () => {
  it("scrolls only when needed", () => {
    const panel = { scrollTop: 100, clientHeight: 100 };
    scrollOptionIntoView(panel, { offsetTop: 120, offsetHeight: 20 }, 0);
    expect(panel.scrollTop).toBe(100);
    scrollOptionIntoView(panel, { offsetTop: 220, offsetHeight: 20 }, 0);
    expect(panel.scrollTop).toBe(140);
    scrollOptionIntoView(panel, { offsetTop: 40, offsetHeight: 20 }, 0);
    expect(panel.scrollTop).toBe(40);
  });
});
