import { getGroupCheckedState, type CheckedState } from "../checkbox/checkbox";
import { normalizeSearch } from "../combobox/combobox";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless TreeView: rows inside rows, such as folders and files.
 *
 * Anatomy (the rows are one flat list; aria-level tells how deep each one is):
 *
 *   div.nexa-tree                     role="tree"
 *     div.nexa-tree__item             role="treeitem", aria-level / -posinset / -setsize / -expanded
 *       span.nexa-tree__guide         one per level, draws the line
 *       span.nexa-tree__toggle        the arrow
 *       span.nexa-tree__check         the box, with `checkable`
 *       svg | img                     icon
 *       span.nexa-tree__text
 *
 * One row at a time is in the Tab order; the arrow keys move.
 * https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
 */

export const TREE_SIZES = ["sm", "md", "lg"] as const;
export const TREE_SELECTIONS = ["none", "single", "multiple"] as const;
export const TREE_EXPAND_TRIGGERS = ["row", "arrow"] as const;

export type TreeSize = (typeof TREE_SIZES)[number];
export type TreeSelection = (typeof TREE_SELECTIONS)[number];
/** What opens a row: a press anywhere on it, or only on its arrow. */
export type TreeExpandTrigger = (typeof TREE_EXPAND_TRIGGERS)[number];

export interface TreeItemInput {
  /** Unique in the whole tree. */
  value: string;
  /** The text shown, searched, and used to jump to it by typing. */
  label: string;
  /** Second, smaller line. */
  description?: string;
  /** Path data (24×24 grid, 2px stroke) of an icon before the text. */
  icon?: string;
  /** Another icon while the row is open, such as an open folder. */
  openIcon?: string;
  /** Can't be selected or ticked. It can still be opened. */
  disabled?: boolean;
  /** The rows inside. */
  children?: readonly TreeItemInput[];
  /** There are rows inside, but they still have to be fetched. See `loadChildren`. */
  lazy?: boolean;
  /** Anything else you need to draw your own rows. */
  data?: unknown;
}

export interface TreeOptions {
  size?: TreeSize;
  /** Lines that show which rows belong together. */
  guides?: boolean;
  selection?: TreeSelection;
  expandOn?: TreeExpandTrigger;
  /** A box in front of every row. */
  checkable?: boolean;
  /** Ticking a row also ticks everything inside it. */
  cascade?: boolean;
}

export const TREE_DEFAULTS: Required<TreeOptions> = {
  size: "md",
  guides: false,
  selection: "single",
  expandOn: "row",
  checkable: false,
  cascade: true,
};

export const TREE_CLASS = "nexa-tree";
export const TREE_ARROW_ICON_PATH = "m9 18 6-6-6-6";
export const TREE_CHECK_ICON_PATH = "M20 6 9 17l-5-5";
export const TREE_MIXED_ICON_PATH = "M5 12h14";

export interface TreeLabels {
  loading: string;
  /** Below a row when fetching the rows inside failed. */
  loadError: string;
  empty: string;
}
export const TREE_LABELS: TreeLabels = {
  loading: "Loading…",
  loadError: "Couldn't load this. Open it to try again.",
  empty: "Nothing found",
};

export function resolveTreeOptions(options: TreeOptions = {}): Required<TreeOptions> {
  const o = resolveOptions(TREE_DEFAULTS, options);
  // With boxes, pressing a row ticks it, unless you ask for both.
  return { ...o, selection: options.selection ?? (o.checkable ? "none" : TREE_DEFAULTS.selection) };
}

export function getTreeClassName(options: TreeOptions = {}): string {
  const o = resolveTreeOptions(options);
  return cx(TREE_CLASS, `${TREE_CLASS}--${o.size}`, o.guides && `${TREE_CLASS}--guides`);
}

/* ---------- Data ---------- */

/** What was fetched, per row. */
export type TreeLoaded = Readonly<Record<string, readonly TreeItemInput[]>>;

/** Puts fetched rows into the tree. */
export function addLoadedTreeItems(
  items: readonly TreeItemInput[],
  loaded: TreeLoaded,
): readonly TreeItemInput[] {
  if (Object.keys(loaded).length === 0) return items;
  return items.map((item) => {
    const children = item.children ?? loaded[item.value];
    return children ? { ...item, children: addLoadedTreeItems(children, loaded) } : item;
  });
}

/** Every row, also those that are closed. */
export function getAllTreeItems(items: readonly TreeItemInput[]): TreeItemInput[] {
  return items.flatMap((item) => [item, ...getAllTreeItems(item.children ?? [])]);
}

export function findTreeItem(items: readonly TreeItemInput[], value: string): TreeItemInput | undefined {
  return getAllTreeItems(items).find((item) => item.value === value);
}

/** The values of the rows around this one, from the outside in. */
export function getTreeParents(items: readonly TreeItemInput[], value: string): string[] {
  for (const item of items) {
    if (item.value === value) return [];
    if (!item.children) continue;
    if (findTreeItem(item.children, value)) return [item.value, ...getTreeParents(item.children, value)];
  }
  return [];
}

/** Values of all rows that can be opened: `expanded={getExpandableTreeItems(items)}` opens everything. */
export function getExpandableTreeItems(items: readonly TreeItemInput[]): string[] {
  return getAllTreeItems(items)
    .filter((item) => item.children && item.children.length > 0)
    .map((item) => item.value);
}

/** Keeps the rows that match, with everything around and inside them. */
export function filterTree(items: readonly TreeItemInput[], query: string): readonly TreeItemInput[] {
  const search = normalizeSearch(query.trim());
  if (!search) return items;
  return items.flatMap((item) => {
    if (normalizeSearch(item.label).includes(search)) return [item];
    const children = filterTree(item.children ?? [], query);
    return children.length > 0 ? [{ ...item, children }] : [];
  });
}

/** The rows to open so that every match is in view. */
export function getTreeMatchParents(items: readonly TreeItemInput[], query: string): string[] {
  const search = normalizeSearch(query.trim());
  if (!search) return [];
  const open: string[] = [];
  const visit = (item: TreeItemInput): boolean => {
    const inside = (item.children ?? []).map(visit).some(Boolean);
    if (inside) open.push(item.value);
    return inside || normalizeSearch(item.label).includes(search);
  };
  items.forEach(visit);
  return open;
}

/** A row on the screen. */
export interface TreeNode {
  item: TreeItemInput;
  /** 1 for the outermost rows. */
  level: number;
  /** Place among its brothers and sisters, from 1. */
  position: number;
  setSize: number;
  parent: string | null;
  expandable: boolean;
  expanded: boolean;
}

/** The rows on the screen, from top to bottom. */
export function getTreeNodes(
  items: readonly TreeItemInput[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent: string | null = null,
): TreeNode[] {
  return items.flatMap((item, index) => {
    const expandable = item.children ? item.children.length > 0 : !!item.lazy;
    const open = expandable && expanded.has(item.value);
    const node: TreeNode = {
      item,
      level,
      position: index + 1,
      setSize: items.length,
      parent,
      expandable,
      expanded: open,
    };
    return open ? [node, ...getTreeNodes(item.children ?? [], expanded, level + 1, item.value)] : [node];
  });
}

/* ---------- Ticking ---------- */

const canTick = (item: TreeItemInput) => !item.disabled;

/** Ticked, not ticked, or partly. With `cascade` a row with rows inside follows those. */
export function getTreeCheckState(
  item: TreeItemInput,
  checked: ReadonlySet<string>,
  cascade = true,
): CheckedState {
  if (!cascade || !item.children || item.children.length === 0) return checked.has(item.value);
  const states = item.children.map((child) => getTreeCheckState(child, checked, cascade));
  if (states.includes("indeterminate")) return "indeterminate";
  return getGroupCheckedState(states.map((state) => state === true));
}

/**
 * The new list after ticking a row. With `cascade` the list has every ticked
 * row, also those with rows inside. Disabled rows keep what they had.
 */
export function toggleTreeCheck(
  items: readonly TreeItemInput[],
  checked: readonly string[],
  value: string,
  cascade = true,
): readonly string[] {
  const item = findTreeItem(items, value);
  if (!item || !canTick(item)) return checked;
  const set = new Set(checked);
  if (!cascade) {
    if (!set.delete(value)) set.add(value);
    return [...set];
  }
  // Only rows that can still change decide the direction, or a disabled row would block "off".
  const leaves = (from: TreeItemInput): TreeItemInput[] =>
    !canTick(from) ? [] : from.children?.length ? from.children.flatMap(leaves) : [from];
  const targets = leaves(item);
  const on = !targets.every((leaf) => set.has(leaf.value));
  for (const leaf of targets) {
    if (on) set.add(leaf.value);
    else set.delete(leaf.value);
  }
  // Rows with rows inside follow from those.
  for (const row of getAllTreeItems(items)) {
    if (!row.children?.length) continue;
    if (getTreeCheckState(row, set) === true) set.add(row.value);
    else set.delete(row.value);
  }
  return [...set];
}

/* ---------- Selecting ---------- */

/** How a row was pressed. */
export interface TreePressModifiers {
  /** Ctrl or ⌘: add or remove this one. */
  toggle?: boolean;
  /** Shift: everything from the last one to here. */
  range?: boolean;
}

/** The new selection after pressing a row. `anchor` is the row where a range starts. */
export function selectTreeItem(
  nodes: readonly TreeNode[],
  selected: readonly string[],
  value: string,
  selection: TreeSelection = "single",
  modifiers: TreePressModifiers = {},
  anchor: string | null = null,
): readonly string[] {
  const at = (v: string | null) => nodes.findIndex((node) => node.item.value === v);
  const index = at(value);
  if (selection === "none" || index === -1 || nodes[index]!.item.disabled) return selected;
  if (selection === "multiple") {
    const from = at(anchor);
    if (modifiers.range && from !== -1) {
      const [start, end] = from < index ? [from, index] : [index, from];
      return nodes
        .slice(start, end + 1)
        .filter((node) => !node.item.disabled)
        .map((node) => node.item.value);
    }
    if (modifiers.toggle)
      return selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value];
  }
  return selected.length === 1 && selected[0] === value ? selected : [value];
}

/* ---------- Keyboard ---------- */

export type TreeKeyAction =
  | { type: "focus"; value: string; range: boolean }
  | { type: "expand"; values: string[] }
  | { type: "collapse"; value: string }
  /** Space: tick, or select. */
  | { type: "toggle"; value: string; range: boolean }
  /** Enter: what a click does. */
  | { type: "press"; value: string }
  | { type: "selectAll" }
  | { type: "type"; key: string };

export interface TreeKeyEvent {
  readonly key: string;
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
}

/** What a key does in the tree, or null when it isn't for the tree. */
export function getTreeKeyAction(
  event: TreeKeyEvent,
  nodes: readonly TreeNode[],
  active: string,
  context: { rtl?: boolean; multiple?: boolean } = {},
): TreeKeyAction | null {
  const index = nodes.findIndex((node) => node.item.value === active);
  const node = nodes[index];
  if (!node || event.altKey) return null;
  const { multiple = false } = context;
  if (event.ctrlKey || event.metaKey)
    return multiple && event.key.toLowerCase() === "a" ? { type: "selectAll" } : null;
  const go = (to: number): TreeKeyAction | null => {
    const target = nodes[Math.max(0, Math.min(nodes.length - 1, to))]!;
    return { type: "focus", value: target.item.value, range: multiple && event.shiftKey };
  };
  const [open, close] = context.rtl ? [Keys.ArrowLeft, Keys.ArrowRight] : [Keys.ArrowRight, Keys.ArrowLeft];
  switch (event.key) {
    case Keys.ArrowDown:
      return go(index + 1);
    case Keys.ArrowUp:
      return go(index - 1);
    case Keys.Home:
      return go(0);
    case Keys.End:
      return go(nodes.length - 1);
    case open:
      if (!node.expandable) return null;
      if (!node.expanded) return { type: "expand", values: [active] };
      return nodes[index + 1]?.parent === active ? go(index + 1) : null;
    case close:
      if (node.expanded) return { type: "collapse", value: active };
      return node.parent === null ? null : { type: "focus", value: node.parent, range: false };
    case Keys.Space:
      return { type: "toggle", value: active, range: multiple && event.shiftKey };
    case Keys.Enter:
      return { type: "press", value: active };
    case "*":
      return {
        type: "expand",
        values: nodes
          .filter((other) => other.parent === node.parent && other.expandable && !other.expanded)
          .map((other) => other.item.value),
      };
  }
  return event.key.length === 1 ? { type: "type", key: event.key } : null;
}

/** The row to go to after typing its first letters. One letter goes round all rows that start with it. */
export function findTreeNodeByText(
  nodes: readonly TreeNode[],
  text: string,
  active: string,
): string | undefined {
  const search = normalizeSearch(text);
  const letter = search[0] ?? "";
  const same = [...search].every((char) => char === letter);
  const index = nodes.findIndex((node) => node.item.value === active);
  const order = [...nodes.slice(index + 1), ...nodes.slice(0, index + 1)];
  // While a word is typed, the row you are on may still be the right one.
  if (!same) order.unshift(...nodes.slice(index, index + 1));
  return order.find((node) => normalizeSearch(node.item.label).startsWith(same ? letter : search))?.item
    .value;
}

/** The row Tab goes to: the last one used, else the selected one, else the first. */
export function getTreeTabStop(
  nodes: readonly TreeNode[],
  active: string | null,
  selected: readonly string[],
): string | null {
  const shown = new Set(nodes.map((node) => node.item.value));
  if (active !== null && shown.has(active)) return active;
  return selected.find((value) => shown.has(value)) ?? nodes[0]?.item.value ?? null;
}

export function getTreeItemAttributes(
  node: TreeNode,
  state: { selected?: boolean; checked?: CheckedState; selection?: TreeSelection; loading?: boolean },
) {
  const { selected = false, checked, selection = "single", loading = false } = state;
  return {
    role: "treeitem" as const,
    "aria-level": node.level,
    "aria-posinset": node.position,
    "aria-setsize": node.setSize,
    "aria-expanded": node.expandable ? node.expanded : undefined,
    "aria-selected": selection === "none" || node.item.disabled ? undefined : selected,
    "aria-checked": checked === undefined ? undefined : checked === "indeterminate" ? "mixed" : checked,
    "aria-disabled": node.item.disabled ? (true as const) : undefined,
    "aria-busy": loading ? (true as const) : undefined,
    "data-value": node.item.value,
  } as const;
}
