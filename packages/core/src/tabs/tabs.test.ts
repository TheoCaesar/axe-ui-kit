import { describe, expect, it } from "vitest";
import {
  getFocusableTabValue,
  getNextTabIndex,
  getTabBadgeText,
  getTabAttributes,
  getTabClassName,
  getTabIds,
  getTabListAttributes,
  getTabPanelAttributes,
  getTabsClassName,
  getTabsKeyAction,
  getTabsRadius,
} from "./tabs";

describe("class names and attributes", () => {
  it("builds root classes", () => {
    expect(getTabsClassName()).toBe("nexa-tabs nexa-tabs--line nexa-tabs--md nexa-tabs--horizontal");
    expect(getTabsClassName({ variant: "pills", orientation: "vertical", fitted: true, size: "sm" })).toBe(
      "nexa-tabs nexa-tabs--pills nexa-tabs--sm nexa-tabs--vertical nexa-tabs--fitted",
    );
  });

  it("turns a radius into CSS", () => {
    expect(["none", "md", 6, "6", "0.4rem", undefined].map(getTabsRadius)).toEqual([
      "0px",
      "var(--nexa-radius-md)",
      "6px",
      "6px",
      "0.4rem",
      undefined,
    ]);
  });

  it("links tab and panel", () => {
    const ids = getTabIds("t", "Account settings");
    expect(ids).toEqual({ tab: "t-tab-Account-settings", panel: "t-panel-Account-settings" });
    expect(getTabAttributes({ selected: true, focusable: true }, ids)).toEqual({
      type: "button",
      role: "tab",
      id: ids.tab,
      "aria-selected": "true",
      "aria-controls": ids.panel,
      tabIndex: 0,
      disabled: false,
      "data-state": "active",
    });
    expect(getTabAttributes({ selected: false, focusable: false, disabled: true }, ids).tabIndex).toBe(-1);
    expect(getTabPanelAttributes(false, ids)).toMatchObject({
      hidden: true,
      "aria-labelledby": ids.tab,
      tabIndex: 0,
    });
    expect(getTabClassName({ selected: true, focusable: true })).toBe(
      "nexa-tabs__tab nexa-tabs__tab--selected",
    );
    expect(getTabListAttributes({ orientation: "vertical" })["aria-orientation"]).toBe("vertical");
  });
});

describe("getTabsKeyAction", () => {
  it("maps arrows by orientation and direction", () => {
    expect(getTabsKeyAction("ArrowRight")).toBe("next");
    expect(getTabsKeyAction("ArrowLeft")).toBe("prev");
    expect(getTabsKeyAction("ArrowDown")).toBeNull();
    expect(getTabsKeyAction("ArrowDown", { orientation: "vertical" })).toBe("next");
    expect(getTabsKeyAction("ArrowRight", { orientation: "vertical" })).toBeNull();
    expect(getTabsKeyAction("ArrowLeft", { dir: "rtl" })).toBe("next");
    expect(getTabsKeyAction("Home")).toBe("first");
    expect(getTabsKeyAction("End")).toBe("last");
    expect(getTabsKeyAction("a")).toBeNull();
  });
});

describe("getNextTabIndex", () => {
  const tabs = [{}, { disabled: true }, {}, {}];

  it("skips disabled tabs and wraps", () => {
    expect(getNextTabIndex(tabs, 0, "next")).toBe(2);
    expect(getNextTabIndex(tabs, 2, "prev")).toBe(0);
    expect(getNextTabIndex(tabs, 3, "next")).toBe(0);
    expect(getNextTabIndex(tabs, 0, "prev")).toBe(3);
  });

  it("stops at the ends without loop", () => {
    expect(getNextTabIndex(tabs, 3, "next", false)).toBe(-1);
    expect(getNextTabIndex(tabs, 0, "prev", false)).toBe(-1);
  });

  it("jumps to the first and last enabled tab", () => {
    const edges = [{ disabled: true }, {}, {}, { disabled: true }];
    expect(getNextTabIndex(edges, 2, "first")).toBe(1);
    expect(getNextTabIndex(edges, 1, "last")).toBe(2);
    expect(getNextTabIndex([{ disabled: true }], 0, "next")).toBe(-1);
  });
});

describe("getFocusableTabValue", () => {
  const tabs = [{ value: "a", disabled: true }, { value: "b" }, { value: "c" }];
  it("prefers the selected tab, else the first enabled", () => {
    expect(getFocusableTabValue(tabs, "c")).toBe("c");
    expect(getFocusableTabValue(tabs, "a")).toBe("b");
    expect(getFocusableTabValue(tabs, undefined)).toBe("b");
    expect(getFocusableTabValue([{ value: "x", disabled: true }], "x")).toBeNull();
  });
});

describe("icons and badges", () => {
  it("adds an icon-position class only when not the default", () => {
    expect(getTabsClassName({ iconPosition: "start" })).toBe(
      "nexa-tabs nexa-tabs--line nexa-tabs--md nexa-tabs--horizontal",
    );
    expect(getTabsClassName({ iconPosition: "top" })).toContain("nexa-tabs--icon-top");
    expect(getTabClassName({ selected: false, focusable: false, iconOnly: true })).toBe(
      "nexa-tabs__tab nexa-tabs__tab--icon-only",
    );
  });

  it("formats badge text", () => {
    expect(getTabBadgeText(3)).toBe("3");
    expect(getTabBadgeText(120)).toBe("99+");
    expect(getTabBadgeText(1200, 999)).toBe("999+");
    expect(getTabBadgeText(0)).toBeNull();
    expect(getTabBadgeText(0, 99, true)).toBe("0");
    expect(getTabBadgeText("New")).toBe("New");
    expect(getTabBadgeText(undefined)).toBeNull();
  });
});
