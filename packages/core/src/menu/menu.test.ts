import { describe, expect, it } from "vitest";
import {
  getMenuClickFocus,
  getMenuItemAttributes,
  getMenuItemClassName,
  getMenuTriggerKeyFocus,
  getNextMenuIndex,
  getTypeaheadIndex,
  isHeadingToSubmenu,
} from "./menu";

describe("menu items", () => {
  it("have the right role and state", () => {
    expect(getMenuItemAttributes().role).toBe("menuitem");
    expect(getMenuItemAttributes()["aria-checked"]).toBeUndefined();
    expect(getMenuItemAttributes({ type: "checkbox" })["aria-checked"]).toBe("false");
    expect(getMenuItemAttributes({ type: "radio", checked: true })["aria-checked"]).toBe("true");
    expect(getMenuItemAttributes({ disabled: true })["aria-disabled"]).toBe("true");
    expect(getMenuItemClassName({ color: "danger", inset: true })).toBe(
      "nexa-menu__item nexa-menu__item--danger nexa-menu__item--inset",
    );
  });
});

describe("opening", () => {
  it("focuses an item only for the keyboard", () => {
    expect(getMenuTriggerKeyFocus("ArrowDown")).toBe("first");
    expect(getMenuTriggerKeyFocus("ArrowUp")).toBe("last");
    expect(getMenuTriggerKeyFocus("Enter")).toBeNull();
    expect(getMenuClickFocus({ detail: 0 })).toBe("first");
    expect(getMenuClickFocus({ detail: 1 })).toBe("none");
  });
});

describe("getNextMenuIndex", () => {
  it("moves, wraps when allowed, and starts at an end", () => {
    expect(getNextMenuIndex(3, 0, "next")).toBe(1);
    expect(getNextMenuIndex(3, 2, "next")).toBe(0);
    expect(getNextMenuIndex(3, 2, "next", false)).toBe(2);
    expect(getNextMenuIndex(3, -1, "next")).toBe(0);
    expect(getNextMenuIndex(3, -1, "prev")).toBe(2);
    expect(getNextMenuIndex(3, 1, "last")).toBe(2);
    expect(getNextMenuIndex(0, -1, "next")).toBe(-1);
  });
});

describe("getTypeaheadIndex", () => {
  const labels = ["Copy", "Cut", " Paste", "Print"];
  it("finds labels by their first letters and cycles with one letter", () => {
    expect(getTypeaheadIndex(labels, "p", -1)).toBe(2);
    expect(getTypeaheadIndex(labels, "p", 2)).toBe(3);
    expect(getTypeaheadIndex(labels, "pp", 3)).toBe(2);
    expect(getTypeaheadIndex(labels, "PR", 2)).toBe(3);
    expect(getTypeaheadIndex(labels, "cu", 1)).toBe(1); // still matches: stay
    expect(getTypeaheadIndex(labels, "x", 0)).toBe(-1);
  });
});

describe("isHeadingToSubmenu", () => {
  const submenu = { left: 200, right: 350, top: 40, bottom: 200 };
  const from = { x: 150, y: 50 };
  it("is true inside the triangle towards the submenu", () => {
    expect(isHeadingToSubmenu({ x: 180, y: 90 }, from, submenu)).toBe(true);
    expect(isHeadingToSubmenu({ x: 150, y: 90 }, from, submenu)).toBe(false);
    expect(isHeadingToSubmenu({ x: 100, y: 60 }, from, submenu)).toBe(false);
  });
  it("works for submenus on the left", () => {
    const left = { left: 0, right: 100, top: 40, bottom: 200 };
    expect(isHeadingToSubmenu({ x: 120, y: 80 }, from, left)).toBe(true);
    expect(isHeadingToSubmenu({ x: 180, y: 80 }, from, left)).toBe(false);
  });
});
