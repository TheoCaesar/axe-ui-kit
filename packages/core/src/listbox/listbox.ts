import { getTypeaheadIndex } from "../menu/menu";
import { getNextTabIndex } from "../tabs/tabs";
import { cx } from "../utils/cx";

/**
 * The list of options that Select and Combobox open. Shared, not a component
 * of its own. Follows https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
 *
 * Anatomy (in <body>, placed by positionFloating):
 *
 *   div.nexa-listbox                         the panel; scrolls
 *     div.nexa-listbox__list                 role="listbox"
 *       div.nexa-listbox__group              role="group" with .nexa-listbox__group-label
 *       div.nexa-listbox__option             role="option", aria-selected, data-active
 *         span.nexa-listbox__option-text     label and .nexa-listbox__option-description
 *         span.nexa-listbox__check           ✓ when selected
 *     div.nexa-listbox__status               "No results" / "Loading…"
 *
 * Focus never enters the list. It stays on the select or the text field, and
 * aria-activedescendant tells screen readers which option is highlighted. That
 * is why everything here works with an "active index" instead of focus.
 */

export interface ListboxOption {
  /** Unique; this is what forms get. */
  value: string;
  /** The text shown, and searched when typing. */
  label: string;
  /** Second, smaller line. */
  description?: string;
  disabled?: boolean;
  /** Options with the same group are shown together under this heading. */
  group?: string;
  /** Extra words that find this option in a combobox ("Holland" for "Netherlands"). */
  keywords?: readonly string[];
}

/** One value, or a list of them with `multiple`. */
export type ListboxValue = string | readonly string[] | null | undefined;

export type ListboxSize = "sm" | "md" | "lg";
export const LISTBOX_CLASS = "nexa-listbox";
/** SVG path data (24×24, 2px stroke). */
export const LISTBOX_CHECK_ICON_PATH = "M20 6 9 17l-5-5";
export const LISTBOX_CHEVRON_ICON_PATH = "m6 9 6 6 6-6";
export const LISTBOX_CLEAR_ICON_PATH = "M18 6 6 18M6 6l12 12";

/** Inside, the selection is always a list. */
export function toListboxValues(value: ListboxValue): readonly string[] {
  if (value == null) return [];
  return typeof value === "string" ? [value] : value;
}

export function getListboxClassName(
  options: { size?: ListboxSize; matchTriggerWidth?: boolean } = {},
): string {
  const { size = "md", matchTriggerWidth = true } = options;
  return cx(
    LISTBOX_CLASS,
    `${LISTBOX_CLASS}--${size}`,
    matchTriggerWidth && `${LISTBOX_CLASS}--match-trigger`,
  );
}

export function getListboxId(baseId: string): string {
  return `${baseId}-listbox`;
}

export function getOptionId(baseId: string, index: number): string {
  return `${baseId}-option-${index}`;
}

export function getListboxAttributes(baseId: string, options: { multiple?: boolean; labelledBy?: string }) {
  return {
    id: getListboxId(baseId),
    role: "listbox" as const,
    "aria-multiselectable": options.multiple ? ("true" as const) : undefined,
    "aria-labelledby": options.labelledBy,
  };
}

export function getOptionAttributes(
  baseId: string,
  index: number,
  state: { selected: boolean; active: boolean; disabled?: boolean },
) {
  return {
    id: getOptionId(baseId, index),
    role: "option" as const,
    "aria-selected": state.selected ? ("true" as const) : ("false" as const),
    "aria-disabled": state.disabled ? ("true" as const) : undefined,
    "data-active": state.active ? "" : undefined,
  };
}

/**
 * Puts options of the same group next to each other, in the order the groups
 * first appear. Every index in this file means a position in this order, which
 * is also the order on screen.
 */
export function sortByGroup<T extends ListboxOption>(options: readonly T[]): T[] {
  const groups = new Map<string | undefined, T[]>();
  for (const option of options) {
    const group = groups.get(option.group);
    if (group) group.push(option);
    else groups.set(option.group, [option]);
  }
  return [...groups.values()].flat();
}

export interface ListboxGroup<T> {
  /** Undefined for options without a group. */
  label: string | undefined;
  items: Array<{ option: T; index: number }>;
}

/** Splits options (sorted with sortByGroup) into groups for rendering. */
export function groupOptions<T extends ListboxOption>(options: readonly T[]): Array<ListboxGroup<T>> {
  const groups: Array<ListboxGroup<T>> = [];
  options.forEach((option, index) => {
    const last = groups[groups.length - 1];
    if (last && last.label === option.group) last.items.push({ option, index });
    else groups.push({ label: option.group, items: [{ option, index }] });
  });
  return groups;
}

export type ListboxMove = "next" | "prev" | "first" | "last" | "pageDown" | "pageUp";
const PAGE = 10;

/** The option to highlight after a key press. Skips disabled ones; -1 when there is none. */
export function getNextOptionIndex(
  options: readonly ListboxOption[],
  current: number,
  move: ListboxMove,
  loop = true,
): number {
  if (move === "pageDown" || move === "pageUp") {
    const step = move === "pageDown" ? 1 : -1;
    const target = Math.min(Math.max(0, current + PAGE * step), options.length - 1);
    // The nearest enabled option at or before the target, seen from where we came.
    for (let i = target; i !== current && i >= 0 && i < options.length; i -= step)
      if (!options[i]!.disabled) return i;
    return current;
  }
  if (current === -1)
    return getNextTabIndex(options, -1, move === "prev" || move === "last" ? "last" : "first");
  const next = getNextTabIndex(options, current, move, loop);
  return next === -1 ? current : next;
}

/** Which option is highlighted when the list opens. */
export function getInitialOptionIndex(
  options: readonly ListboxOption[],
  values: readonly string[],
  focus: "selected" | "first" | "last" = "selected",
): number {
  if (focus === "selected") {
    const selected = options.findIndex((option) => !option.disabled && values.includes(option.value));
    if (selected !== -1) return selected;
  }
  return getNextOptionIndex(options, -1, focus === "last" ? "last" : "first");
}

/** The selection after choosing `value`. Returns the same array when nothing changes. */
export function toggleListboxValue(
  values: readonly string[],
  value: string,
  options: { multiple?: boolean; max?: number } = {},
): readonly string[] {
  if (!options.multiple) return values.length === 1 && values[0] === value ? values : [value];
  if (values.includes(value)) return values.filter((v) => v !== value);
  return options.max !== undefined && values.length >= options.max ? values : [...values, value];
}

export interface Typeahead {
  /** True while the user is in the middle of typing a word; Space then belongs to the word. */
  isTyping(): boolean;
  /** Adds a letter and returns the matching option, or -1. */
  type(char: string, options: readonly ListboxOption[], current: number): number;
}

/** Typing to jump to an option. Letters typed quickly after each other form a word. */
export function createTypeahead(timeout = 700): Typeahead {
  let search = "";
  let typedAt = 0;
  const isTyping = () => search !== "" && Date.now() - typedAt <= timeout;
  return {
    isTyping,
    type(char, options, current) {
      search = isTyping() ? search + char : char;
      typedAt = Date.now();
      return getTypeaheadIndex(
        options.map((option) => (option.disabled ? "" : option.label)),
        search,
        current,
      );
    },
  };
}

/** Scrolls the panel just far enough to show an option. (scrollIntoView would also scroll the page.) */
export function scrollOptionIntoView(
  panel: { scrollTop: number; readonly clientHeight: number },
  option: { readonly offsetTop: number; readonly offsetHeight: number },
  padding = 4,
): void {
  const top = option.offsetTop - padding;
  const bottom = option.offsetTop + option.offsetHeight + padding;
  if (top < panel.scrollTop) panel.scrollTop = top;
  else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
}
