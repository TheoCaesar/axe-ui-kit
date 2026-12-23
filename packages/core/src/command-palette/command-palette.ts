import { normalizeSearch } from "../combobox/combobox";
import { sortByGroup, type ListboxMove, type ListboxOption } from "../listbox/listbox";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Command palette: a search field with a list of actions and pages,
 * opened with Ctrl+K (⌘K on a Mac). The menu can also stand in the page.
 *
 * Anatomy:
 *
 *   div.nexa-dialog-overlay > div.nexa-dialog.nexa-command-dialog
 *     div.nexa-command
 *       div.nexa-command__search
 *         button.nexa-command__back        inside a sub page
 *         input.nexa-command__input        role="combobox", keeps the focus
 *       div.nexa-command__list             role="listbox"
 *         div role="group"
 *           div.nexa-command__heading
 *           div|a.nexa-command__item       role="option": icon, text, shortcut
 *       div.nexa-command__status           role="status": loading, nothing found
 *       div.nexa-command__footer           optional hints
 */

export const COMMAND_SIZES = ["sm", "md", "lg"] as const;
export type CommandSize = (typeof COMMAND_SIZES)[number];

export interface CommandItemInput extends ListboxOption {
  /** Path data (24×24 grid, 2px stroke) of an icon before the text. */
  icon?: string;
  /** Keys to show at the end, such as "mod+n". Only shown: listening for them is up to the app. */
  shortcut?: string;
  /** Makes it a link. */
  href?: string;
  /** Opens a sub page with these items instead of running something. */
  items?: readonly CommandItemInput[];
  /** Text in the empty search field of the sub page. */
  placeholder?: string;
  /** Runs when this item is chosen, next to the event of the palette itself. */
  onSelect?: () => void;
  /** Leave the palette open afterwards. */
  keepOpen?: boolean;
}

export interface CommandOptions {
  size?: CommandSize;
  /** The arrow keys go round from the last item to the first. */
  loop?: boolean;
}
export const COMMAND_DEFAULTS: Required<CommandOptions> = { size: "md", loop: true };
export const COMMAND_HOTKEY = "mod+k";

/** Texts, for translation. */
export interface CommandLabels {
  /** Name of the dialog and of the search field. */
  title: string;
  placeholder: string;
  empty: string;
  loading: string;
  back: string;
  navigate: string;
  select: string;
  close: string;
}
export const COMMAND_LABELS: CommandLabels = {
  title: "Command palette",
  placeholder: "Search for a command…",
  empty: "Nothing found",
  loading: "Loading…",
  back: "Back",
  navigate: "Navigate",
  select: "Select",
  close: "Close",
};

export const COMMAND_CLASS = "nexa-command";
export const COMMAND_SEARCH_ICON_PATH = "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.35-4.35";
export const COMMAND_BACK_ICON_PATH = "M19 12H5M11 18l-6-6 6-6";
export const COMMAND_MORE_ICON_PATH = "M9 6l6 6-6 6";

export function getCommandClassName(options: CommandOptions = {}): string {
  return cx(COMMAND_CLASS, `${COMMAND_CLASS}--${resolveOptions(COMMAND_DEFAULTS, options).size}`);
}

/** Classes of the dialog around it, next to the dialog's own. */
export const COMMAND_DIALOG_CLASS = "nexa-command-dialog";

/** Are the letters of `term` in `text`, in this order? "gst" is in "git status". */
function isSubsequence(text: string, term: string): boolean {
  let i = 0;
  for (const char of text) if (char === term[i]) i++;
  return i === term.length;
}

function scoreLabel(label: string, term: string): number {
  if (label === term) return 100;
  if (label.startsWith(term)) return 80;
  if (label.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(term))) return 60;
  if (label.includes(term)) return 40;
  // One or two loose letters are in nearly every text.
  return term.length > 2 && isSubsequence(label, term) ? 5 : 0;
}

/** How well an item fits the search: 0 is not at all. Every word has to be found somewhere. */
export function scoreCommand(item: CommandItemInput, query: string): number {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const label = normalizeSearch(item.label);
  const rest: Array<[string | undefined, number]> = [
    ...(item.keywords ?? []).map((word): [string, number] => [word, 30]),
    [item.description, 15],
    [item.group, 10],
  ];
  let total = label === terms.join(" ") ? 100 : 0;
  for (const term of terms) {
    const other = rest.map(([text, points]) =>
      text !== undefined && normalizeSearch(text).includes(term) ? points : 0,
    );
    const score = Math.max(scoreLabel(label, term), ...other);
    if (score === 0) return 0;
    total += score;
  }
  return total;
}

/** `false`: the items are filtered already, for example by a server. Or your own score: 0 leaves an item out. */
export type CommandFilter = false | ((item: CommandItemInput, query: string) => number);

/** The items to show, best first. Groups stay together, the one with the best item on top. */
export function getCommandItems(
  items: readonly CommandItemInput[],
  query: string,
  filter: CommandFilter = scoreCommand,
  limit = Infinity,
): CommandItemInput[] {
  if (filter === false || query.trim() === "") return sortByGroup(items).slice(0, limit);
  const scored = items
    .map((item) => ({ item, score: filter(item, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  return sortByGroup(scored.map(({ item }) => item));
}

/** The items of the sub page at `path`, and the item that opened it. */
export function getCommandPage(
  items: readonly CommandItemInput[],
  path: readonly string[],
): { items: readonly CommandItemInput[]; parent?: CommandItemInput } {
  let page: { items: readonly CommandItemInput[]; parent?: CommandItemInput } = { items };
  for (const value of path) {
    const parent = page.items.find((item) => item.value === value);
    if (!parent?.items) break;
    page = { items: parent.items, parent };
  }
  return page;
}

export type CommandKeyAction = { type: "move"; move: ListboxMove } | { type: "choose" } | { type: "back" };

const MOVES: Record<string, ListboxMove> = {
  [Keys.ArrowDown]: "next",
  [Keys.ArrowUp]: "prev",
  PageDown: "pageDown",
  PageUp: "pageUp",
};

/** What a key does in the search field. Null: the field handles it. */
export function getCommandKeyAction(
  event: { readonly key: string; readonly isComposing?: boolean; readonly altKey?: boolean },
  state: { query: string; nested: boolean },
): CommandKeyAction | null {
  // Enter also ends typing in, for example, Japanese.
  if (event.isComposing || event.altKey) return null;
  const move = MOVES[event.key];
  if (move) return { type: "move", move };
  if (event.key === Keys.Enter) return { type: "choose" };
  if (event.key === "Backspace" && state.nested && state.query === "") return { type: "back" };
  // With text in the field, Home and End move the cursor in it.
  if (state.query === "" && event.key === Keys.Home) return { type: "move", move: "first" };
  if (state.query === "" && event.key === Keys.End) return { type: "move", move: "last" };
  return null;
}
