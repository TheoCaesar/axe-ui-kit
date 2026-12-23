import { describe, expect, it } from "vitest";
import {
  addLoadedTreeItems,
  filterTree,
  findTreeNodeByText,
  getExpandableTreeItems,
  getTreeCheckState,
  getTreeClassName,
  getTreeItemAttributes,
  getTreeKeyAction,
  getTreeMatchParents,
  getTreeNodes,
  getTreeParents,
  getTreeTabStop,
  resolveTreeOptions,
  selectTreeItem,
  toggleTreeCheck,
  type TreeItemInput,
} from "./tree-view";

const items: TreeItemInput[] = [
  {
    value: "src",
    label: "src",
    children: [
      { value: "app", label: "App.tsx" },
      { value: "ui", label: "ui", children: [{ value: "button", label: "Button.tsx" }] },
      { value: "locked", label: "locked.ts", disabled: true },
    ],
  },
  { value: "docs", label: "docs", lazy: true },
  { value: "readme", label: "README.md" },
];
const shown = (open: string[]) => getTreeNodes(items, new Set(open));
const values = (open: string[]) => shown(open).map((node) => node.item.value);
const key = (name: string, extra = {}) => ({
  key: name,
  shiftKey: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...extra,
});

describe("rows", () => {
  it("shows only what is inside open rows, with levels and places", () => {
    expect(values([])).toEqual(["src", "docs", "readme"]);
    expect(values(["ui"])).toEqual(["src", "docs", "readme"]);
    expect(values(["src", "ui"])).toEqual(["src", "app", "ui", "button", "locked", "docs", "readme"]);
    expect(shown(["src", "ui"])[3]).toMatchObject({ level: 3, position: 1, setSize: 1, parent: "ui" });
    expect(shown([])[1]).toMatchObject({ expandable: true, expanded: false, position: 2, setSize: 3 });
  });

  it("puts fetched rows in their place", () => {
    const loaded = addLoadedTreeItems(items, { docs: [{ value: "guide", label: "Guide" }] });
    expect(getTreeNodes(loaded, new Set(["docs"])).map((n) => n.item.value)).toContain("guide");
    expect(addLoadedTreeItems(items, {})).toBe(items);
  });

  it("finds parents and rows that open", () => {
    expect(getTreeParents(items, "button")).toEqual(["src", "ui"]);
    expect(getTreeParents(items, "nope")).toEqual([]);
    expect(getExpandableTreeItems(items)).toEqual(["src", "ui"]);
  });

  it("searches, keeping what is around a match", () => {
    expect(filterTree(items, "BUTTON")).toMatchObject([{ value: "src", children: [{ value: "ui" }] }]);
    expect(getTreeMatchParents(items, "button")).toEqual(["ui", "src"]);
    expect(filterTree(items, " ")).toBe(items);
    expect(filterTree(items, "zzz")).toEqual([]);
  });
});

describe("ticking", () => {
  const state = (value: string, checked: readonly string[]) =>
    getTreeCheckState(
      value === "src" ? items[0]! : items[0]!.children!.find((item) => item.value === value)!,
      new Set(checked),
    );

  it("ticks everything inside, but not what is disabled", () => {
    const checked = toggleTreeCheck(items, [], "src");
    expect([...checked].sort()).toEqual(["app", "button", "ui"]);
    expect(state("src", checked)).toBe("indeterminate");
    // The disabled row doesn't stop it from going off again.
    expect(toggleTreeCheck(items, checked, "src")).toEqual([]);
  });

  it("follows what is inside", () => {
    const checked = toggleTreeCheck(items, [], "button");
    expect([...checked].sort()).toEqual(["button", "ui"]);
    expect(state("ui", checked)).toBe(true);
    expect(state("src", checked)).toBe("indeterminate");
    expect(state("src", [])).toBe(false);
  });

  it("only ticks the row itself without cascade", () => {
    expect(toggleTreeCheck(items, [], "src", false)).toEqual(["src"]);
    expect(toggleTreeCheck(items, ["src"], "src", false)).toEqual([]);
    expect(toggleTreeCheck(items, [], "locked")).toEqual([]);
  });
});

describe("selecting", () => {
  const nodes = shown(["src"]);
  it("selects one, several, or a range", () => {
    expect(selectTreeItem(nodes, ["src"], "app")).toEqual(["app"]);
    expect(selectTreeItem(nodes, ["src"], "app", "none")).toEqual(["src"]);
    expect(selectTreeItem(nodes, ["src"], "locked")).toEqual(["src"]);
    expect(selectTreeItem(nodes, ["src"], "app", "single", { toggle: true })).toEqual(["app"]);
    expect(selectTreeItem(nodes, ["src"], "app", "multiple", { toggle: true })).toEqual(["src", "app"]);
    expect(selectTreeItem(nodes, ["src", "app"], "app", "multiple", { toggle: true })).toEqual(["src"]);
    expect(selectTreeItem(nodes, [], "docs", "multiple", { range: true }, "app")).toEqual([
      "app",
      "ui",
      "docs",
    ]);
  });
});

describe("keyboard", () => {
  const nodes = shown(["src"]);
  it("moves, opens and closes", () => {
    const act = (name: string, at: string, context = {}) => getTreeKeyAction(key(name), nodes, at, context);
    expect(act("ArrowDown", "src")).toMatchObject({ type: "focus", value: "app" });
    expect(act("End", "src")).toMatchObject({ value: "readme" });
    expect(act("ArrowRight", "src")).toMatchObject({ type: "focus", value: "app" });
    expect(act("ArrowRight", "ui")).toEqual({ type: "expand", values: ["ui"] });
    expect(act("ArrowRight", "app")).toBeNull();
    expect(act("ArrowLeft", "app")).toMatchObject({ type: "focus", value: "src" });
    expect(act("ArrowLeft", "src")).toEqual({ type: "collapse", value: "src" });
    expect(act("ArrowRight", "src", { rtl: true })).toEqual({ type: "collapse", value: "src" });
    expect(act("*", "src")).toEqual({ type: "expand", values: ["docs"] });
    expect(act("r", "src")).toEqual({ type: "type", key: "r" });
  });

  it("selects more with Shift and Ctrl+A only when that is allowed", () => {
    expect(getTreeKeyAction(key("a", { ctrlKey: true }), nodes, "src")).toBeNull();
    expect(getTreeKeyAction(key("a", { ctrlKey: true }), nodes, "src", { multiple: true })).toEqual({
      type: "selectAll",
    });
    expect(
      getTreeKeyAction(key("ArrowDown", { shiftKey: true }), nodes, "src", { multiple: true }),
    ).toMatchObject({ range: true });
  });

  it("jumps to a row by typing", () => {
    expect(findTreeNodeByText(nodes, "r", "src")).toBe("readme");
    expect(findTreeNodeByText(nodes, "do", "src")).toBe("docs");
    expect(findTreeNodeByText(nodes, "do", "docs")).toBe("docs");
    expect(findTreeNodeByText(nodes, "x", "src")).toBeUndefined();
  });

  it("keeps one row in the Tab order", () => {
    expect(getTreeTabStop(nodes, "gone", ["ui"])).toBe("ui");
    expect(getTreeTabStop(nodes, "app", ["ui"])).toBe("app");
    expect(getTreeTabStop([], null, [])).toBeNull();
  });
});

it("has options, classes and attributes", () => {
  expect(getTreeClassName({ guides: true })).toBe("nexa-tree nexa-tree--md nexa-tree--guides");
  expect(resolveTreeOptions({ checkable: true }).selection).toBe("none");
  expect(resolveTreeOptions().selection).toBe("single");
  expect(getTreeItemAttributes(shown([])[0]!, { checked: "indeterminate", selection: "none" })).toMatchObject(
    {
      "aria-expanded": false,
      "aria-checked": "mixed",
      "aria-selected": undefined,
    },
  );
});
