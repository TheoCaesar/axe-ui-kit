import { describe, expect, it } from "vitest";
import {
  getNavbarClassName,
  getNavbarHidden,
  getNavbarLinkAttributes,
  getNavbarPartClassName,
  getNavbarToggleAttributes,
  getScrollParent,
} from "./navbar";

it("builds the class name", () => {
  expect(getNavbarClassName()).toBe(
    "nexa-navbar nexa-navbar--solid nexa-navbar--static nexa-navbar--md nexa-navbar--links-pill nexa-navbar--collapse-md nexa-navbar--bordered",
  );
  const other = getNavbarClassName({ collapseBelow: "never", maxWidth: "lg", bordered: false }, true);
  expect(other).toContain("nexa-navbar--max-lg");
  expect(other).toContain("nexa-navbar--open");
  expect(other).not.toContain("collapse");
  expect(other).not.toContain("bordered");
});

it("names its parts", () => {
  expect(getNavbarPartClassName("nav", true, "center")).toBe(
    "nexa-navbar__nav nexa-navbar__nav--center nexa-navbar__collapse",
  );
  expect(getNavbarPartClassName("actions", false)).toBe("nexa-navbar__actions");
});

it("describes the toggle and the links", () => {
  expect(getNavbarToggleAttributes(false, "x")).toEqual({
    "aria-expanded": "false",
    "aria-controls": "x",
    "aria-label": "Open menu",
  });
  expect(getNavbarLinkAttributes({ active: true })["aria-current"]).toBe("page");
});

describe("getNavbarHidden", () => {
  it("hides on the way down and shows on the way up", () => {
    expect(getNavbarHidden(200, 150, 56)).toBe(true);
    expect(getNavbarHidden(200, 250, 56)).toBe(false);
  });
  it("always shows near the top", () => {
    expect(getNavbarHidden(40, 10, 56)).toBe(false);
    expect(getNavbarHidden(-20, 0, 56)).toBe(false);
  });
  it("ignores tiny moves", () => {
    expect(getNavbarHidden(202, 200, 56)).toBeUndefined();
  });
});

it("finds what scrolls", () => {
  type Node = { overflow: string; parent: Node | null };
  const page: Node = { overflow: "visible", parent: null };
  const box: Node = { overflow: "auto", parent: page };
  const bar: Node = { overflow: "visible", parent: { overflow: "visible", parent: box } };
  const find = (node: Node) =>
    getScrollParent(
      node,
      (n) => n.overflow,
      (n) => n.parent,
    );
  expect(find(bar)).toBe(box);
  expect(find(box)).toBeUndefined();
});
