import { describe, expect, it } from "vitest";
import {
  getSidebarAttributes,
  getSidebarLayerClassName,
  getSidebarToggle,
  getSidebarTriggerAttributes,
  isSidebarRail,
  isSidebarShown,
} from "./sidebar";

const wide = { narrow: false, collapsed: false, open: false };
const collapsed = { ...wide, collapsed: true };
const narrow = { ...wide, narrow: true };
const over = { ...narrow, open: true };

describe("state", () => {
  it("shows a strip of icons or nothing when collapsed", () => {
    expect(isSidebarRail(collapsed)).toBe(true);
    expect(isSidebarShown(collapsed)).toBe(true);
    expect(isSidebarRail(collapsed, { collapsible: "hidden" })).toBe(false);
    expect(isSidebarShown(collapsed, { collapsible: "hidden" })).toBe(false);
  });

  it("only looks at `open` on a narrow layout", () => {
    expect(isSidebarShown({ ...narrow, collapsed: false })).toBe(false);
    expect(isSidebarShown({ ...over, collapsed: true })).toBe(true);
    expect(isSidebarRail({ ...over, collapsed: true })).toBe(false);
  });

  it("toggles what is on screen", () => {
    expect(getSidebarToggle(wide)).toEqual({ type: "collapsed", value: true });
    expect(getSidebarToggle(over)).toEqual({ type: "open", value: false });
  });
});

it("builds the class name", () => {
  expect(getSidebarLayerClassName({}, wide)).toBe(
    "nexa-sidebar-layer nexa-sidebar-layer--start nexa-sidebar-layer--plain nexa-sidebar-layer--md",
  );
  expect(getSidebarLayerClassName({}, collapsed)).toContain("nexa-sidebar-layer--icons");
  expect(getSidebarLayerClassName({ collapsible: "none" }, collapsed)).not.toContain("--none");
  expect(getSidebarLayerClassName({}, { ...over, collapsed: true })).toMatch(
    /--over nexa-sidebar-layer--open$/,
  );
});

it("is a dialog only while it is over the content", () => {
  expect(getSidebarAttributes("s", wide, "Menu").role).toBeUndefined();
  expect(getSidebarAttributes("s", over, "Menu")).toEqual({
    id: "s",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Menu",
    tabIndex: -1,
  });
});

it("describes the trigger", () => {
  expect(getSidebarTriggerAttributes("s", false)).toEqual({
    "aria-controls": "s",
    "aria-expanded": "false",
    "aria-label": "Open sidebar",
  });
});
