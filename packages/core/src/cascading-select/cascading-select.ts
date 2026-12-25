import { normalizeSearch } from "../combobox/combobox";
import { getSelectClassName, type SelectOptions } from "../select/select";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless CascadingSelect: choose step by step, where every choice decides
 * what comes next: country, city, street.
 *
 * The field looks like a Select, so it uses those classes. The panel, in <body>:
 *
 *   div.nexa-cascade[role=tree]
 *     div.nexa-cascade__columns
 *       div.nexa-cascade__column[role=group]          one per level
 *         div.nexa-cascade__option[role=treeitem]     aria-level, aria-expanded, aria-selected
 *     div.nexa-cascade__status[role=status]
 *
 * On a small screen there is one column at a time, with a button to go back.
 *
 * Focus stays in the field (or in its search field); aria-activedescendant tells
 * which option is meant. Keyboard: Up and Down in a column, Right goes deeper,
 * Left goes back, Enter chooses, typing jumps to a word, Escape closes.
 */

export interface CascadeOption {
  /** Unique among the options next to it. */
  value: string;
  label: string;
  /** Second, smaller line. */
  description?: string;
  disabled?: boolean;
  /** The next step. */
  children?: readonly CascadeOption[];
  /** There is a next step that isn't loaded yet: `loadChildren` gets it. */
  hasChildren?: boolean;
  /** Extra words to find it with. */
  keywords?: readonly string[];
}

export const CASCADE_LAYOUTS = ["auto", "columns", "drill"] as const;
export type CascadeLayout = (typeof CASCADE_LAYOUTS)[number];
export const CASCADE_EXPAND_ON = ["click", "hover"] as const;
export type CascadeExpandOn = (typeof CASCADE_EXPAND_ON)[number];

export interface CascadingSelectOptions extends Omit<SelectOptions, "multiple"> {
  /** A step in between can be chosen too, such as only the country. */
  anyLevel?: boolean;
  /** "columns": all steps next to each other. "drill": one at a time. "auto": what fits. */
  layout?: CascadeLayout;
  /** When the next step opens. */
  expandOn?: CascadeExpandOn;
}

export interface CascadingSelectLabels {
  back: string;
  loading: string;
  loadError: string;
  empty: string;
  search: string;
  noResults: string;
  clear: string;
}
export const CASCADING_SELECT_LABELS: CascadingSelectLabels = {
  back: "Back",
  loading: "Loading…",
  loadError: "This could not be loaded",
  empty: "No options",
  search: "Search",
  noResults: "No results found",
  clear: "Clear",
};

export const CASCADE_CLASS = "nexa-cascade";
export const CASCADE_NEXT_ICON_PATH = "m9 18 6-6-6-6";
export const CASCADE_BACK_ICON_PATH = "m15 18-6-6 6-6";
/** Narrower windows show one step at a time. */
export const CASCADE_DRILL_WIDTH = 640;

export const getCascadingSelectClassName = (options: CascadingSelectOptions = {}): string =>
  cx(getSelectClassName(options), "nexa-cascading-select");

/** The values from the first step to the last. */
export type CascadePath = readonly string[];
export const toCascadeKey = (path: CascadePath): string => JSON.stringify(path);
export const isSamePath = (a: CascadePath, b: CascadePath): boolean =>
  a.length === b.length && a.every((value, i) => value === b[i]);
export const isBranch = (option: CascadeOption): boolean =>
  option.children !== undefined ? option.children.length > 0 : !!option.hasChildren;

/** What `loadChildren` gave, by path. */
export type CascadeLoaded = Readonly<Record<string, readonly CascadeOption[] | "loading" | "error">>;

/** The options after a path. A text when they are not there (yet). */
export function getCascadeChildren(
  options: readonly CascadeOption[],
  path: CascadePath,
  loaded: CascadeLoaded = {},
): readonly CascadeOption[] | "loading" | "error" {
  let list = options;
  for (let i = 0; i < path.length; i++) {
    const option = list.find((one) => one.value === path[i]);
    if (!option) return [];
    const next = option.children ?? loaded[toCascadeKey(path.slice(0, i + 1))] ?? [];
    if (typeof next === "string") return next;
    list = next;
  }
  return list;
}

/** The options along a path. Shorter than the path when something isn't there. */
export function getCascadeOptions(
  options: readonly CascadeOption[],
  path: CascadePath,
  loaded: CascadeLoaded = {},
): CascadeOption[] {
  const found: CascadeOption[] = [];
  for (let i = 0; i < path.length; i++) {
    const list = getCascadeChildren(options, path.slice(0, i), loaded);
    const option = typeof list === "string" ? undefined : list.find((one) => one.value === path[i]);
    if (!option) break;
    found.push(option);
  }
  return found;
}

/** "Netherlands / Utrecht". A value that isn't in the options shows itself. */
export function getCascadeText(
  options: readonly CascadeOption[],
  path: CascadePath | null | undefined,
  {
    loaded,
    separator = " / ",
    lastOnly = false,
  }: { loaded?: CascadeLoaded; separator?: string; lastOnly?: boolean } = {},
): string {
  if (!path?.length) return "";
  const found = getCascadeOptions(options, path, loaded);
  const labels = path.map((value, i) => found[i]?.label ?? value);
  return lastOnly ? labels[labels.length - 1]! : labels.join(separator);
}

export interface CascadeColumn {
  /** Path of the option this column belongs to; empty for the first one. */
  parent: CascadePath;
  options: readonly CascadeOption[];
  status: "loading" | "error" | null;
}

/** The columns on screen while `active` is the option that is meant. */
export function getCascadeColumns(
  options: readonly CascadeOption[],
  active: CascadePath,
  loaded: CascadeLoaded = {},
): CascadeColumn[] {
  const columns: CascadeColumn[] = [];
  for (let level = 0; level <= active.length; level++) {
    const parent = active.slice(0, level);
    const last = getCascadeOptions(options, parent, loaded);
    if (level > 0) {
      const option = last[level - 1];
      if (!option || !isBranch(option) || option.disabled) break;
    }
    const list = getCascadeChildren(options, parent, loaded);
    const status = typeof list === "string" ? list : null;
    columns.push({ parent, options: typeof list === "string" ? [] : list, status });
    if (status) break;
  }
  return columns;
}

/** The first one that can be chosen, from `start` in this direction. */
const findEnabled = (list: readonly CascadeOption[], start: number, step: 1 | -1) => {
  for (let i = 0; i < list.length; i++) {
    const index = (((start + i * step) % list.length) + list.length) % list.length;
    if (!list[index]!.disabled) return index;
  }
  return -1;
};

export type CascadeKeyAction =
  | { type: "move"; path: CascadePath }
  /** Chooses, or goes deeper when it can't be chosen. */
  | { type: "choose" }
  | { type: "close" }
  | { type: "leave" };

/** What a key does while the panel is open. Null: nothing. */
export function getCascadeKeyAction(
  key: string,
  options: readonly CascadeOption[],
  active: CascadePath,
  {
    loaded = {},
    rtl = false,
    searching = false,
  }: { loaded?: CascadeLoaded; rtl?: boolean; searching?: boolean } = {},
): CascadeKeyAction | null {
  if (key === Keys.Escape) return { type: "close" };
  if (key === "Tab") return { type: "leave" };
  if (key === Keys.Enter || (key === Keys.Space && !searching)) return { type: "choose" };
  const parent = active.slice(0, -1);
  const list = getCascadeChildren(options, parent, loaded);
  if (typeof list === "string" || list.length === 0) return null;
  const index = list.findIndex((option) => option.value === active[active.length - 1]);
  const go = (to: number): CascadeKeyAction | null =>
    to === -1 ? null : { type: "move", path: [...parent, list[to]!.value] };
  if (key === Keys.ArrowDown) return go(findEnabled(list, index + 1, 1));
  if (key === Keys.ArrowUp) return go(findEnabled(list, index === -1 ? list.length - 1 : index - 1, -1));
  // In a search field these keys belong to the text.
  if (searching) return null;
  if (key === Keys.Home) return go(findEnabled(list, 0, 1));
  if (key === Keys.End) return go(findEnabled(list, list.length - 1, -1));
  if (key === (rtl ? Keys.ArrowRight : Keys.ArrowLeft))
    return parent.length ? { type: "move", path: parent } : null;
  if (key === (rtl ? Keys.ArrowLeft : Keys.ArrowRight)) {
    if (index === -1) return go(findEnabled(list, 0, 1));
    const next = getCascadeChildren(options, active, loaded);
    if (typeof next === "string") return null;
    const first = findEnabled(next, 0, 1);
    return first === -1 ? null : { type: "move", path: [...active, next[first]!.value] };
  }
  return null;
}

/** The first option that is meant when the panel opens: the chosen one, or the first. */
export function getInitialCascadePath(
  options: readonly CascadeOption[],
  value: CascadePath | null | undefined,
  loaded: CascadeLoaded = {},
): CascadePath {
  const found = value ? getCascadeOptions(options, value, loaded) : [];
  if (found.length) return found.map((option) => option.value);
  const first = findEnabled(options, 0, 1);
  return first === -1 ? [] : [options[first]!.value];
}

export interface CascadeResult {
  path: CascadePath;
  label: string;
  disabled: boolean;
}

/** Every option that can be chosen and has all the words that are searched for, in its own text or in that of its parents. */
export function searchCascade(
  options: readonly CascadeOption[],
  query: string,
  {
    loaded = {},
    anyLevel = false,
    separator = " / ",
    limit = 50,
  }: {
    loaded?: CascadeLoaded;
    anyLevel?: boolean;
    separator?: string;
    limit?: number;
  } = {},
): CascadeResult[] {
  const words = normalizeSearch(query.trim()).split(/\s+/).filter(Boolean);
  const results: CascadeResult[] = [];
  const visit = (
    list: readonly CascadeOption[],
    path: string[],
    labels: string[],
    text: string,
    off: boolean,
  ) => {
    for (const option of list) {
      if (results.length >= limit) return;
      const nextPath = [...path, option.value];
      const nextLabels = [...labels, option.label];
      const nextText = `${text} ${normalizeSearch([option.label, ...(option.keywords ?? [])].join(" "))}`;
      const disabled = off || !!option.disabled;
      if ((anyLevel || !isBranch(option)) && words.every((word) => nextText.includes(word)))
        results.push({ path: nextPath, label: nextLabels.join(separator), disabled });
      const children = getCascadeChildren(options, nextPath, loaded);
      if (typeof children !== "string") visit(children, nextPath, nextLabels, nextText, disabled);
    }
  };
  visit(options, [], [], "", false);
  return results;
}

const toIdPart = (value: string) => value.replace(/[^\w-]/g, (char) => `_${char.charCodeAt(0).toString(36)}`);
export const getCascadeOptionId = (baseId: string, path: CascadePath): string =>
  `${baseId}-option-${path.map(toIdPart).join("-")}`;

export function getCascadeOptionAttributes(
  baseId: string,
  path: CascadePath,
  option: CascadeOption,
  { active, value, open }: { active: CascadePath; value: CascadePath | null | undefined; open: boolean },
) {
  const isActive = isSamePath(active, path);
  const onPath = !!value && path.every((one, i) => one === value[i]);
  return {
    id: getCascadeOptionId(baseId, path),
    role: "treeitem" as const,
    "aria-level": path.length,
    "aria-selected": onPath && value.length === path.length ? ("true" as const) : ("false" as const),
    "aria-expanded": isBranch(option) ? (open ? ("true" as const) : ("false" as const)) : undefined,
    "aria-disabled": option.disabled ? ("true" as const) : undefined,
    "data-active": isActive ? "" : undefined,
    /** The way to the option that is meant. */
    "data-open": open ? "" : undefined,
    /** The way to the option that is chosen. */
    "data-chosen": onPath ? "" : undefined,
  };
}
