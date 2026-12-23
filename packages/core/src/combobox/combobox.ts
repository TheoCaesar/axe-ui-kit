import { getInputClassName, type InputIds, type InputParts } from "../input/input";
import type { ListboxOption, ListboxMove } from "../listbox/listbox";
import { sortByGroup } from "../listbox/listbox";
import {
  getListboxMove,
  getPopupFieldAttributes,
  resolveSelectOptions,
  type FieldKeyEvent,
  type SelectOptions,
  type SelectState,
} from "../select/select";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless Combobox: a text field with a filtered list of options, also called
 * autocomplete. Follows https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
 *
 * Anatomy. Like Select, the field uses the Input's classes:
 *
 *   div.nexa-input.nexa-combobox
 *     label.nexa-input__label
 *     div.nexa-input__control
 *       span.nexa-input__prefix               optional slot
 *       div.nexa-combobox__values
 *         span.nexa-combobox__chip            one per value with `multiple`, with a × button
 *         input.nexa-input__native            role="combobox", aria-autocomplete="list"
 *       span.nexa-input__spinner              while loading
 *       button.nexa-select__clear
 *       button.nexa-select__chevron           opens the whole list; not in the Tab order
 *     div.nexa-input__footer
 *   div.nexa-listbox                          see listbox.ts
 *
 * Text and value are two things. What you type only searches; the value
 * changes when an option is chosen. Leaving the field puts the text of the
 * chosen option back.
 */

export interface ComboboxOptions extends SelectOptions {
  /** Offer to add the typed text as a new option. */
  creatable?: boolean;
}

export const COMBOBOX_CLASS = "nexa-combobox";
/** The value of the "Create …" row. */
export const COMBOBOX_CREATE_VALUE = "__nexa-create__";

export function getComboboxClassName(options: ComboboxOptions = {}): string {
  return cx(
    getInputClassName(options),
    COMBOBOX_CLASS,
    resolveSelectOptions(options).multiple && `${COMBOBOX_CLASS}--multiple`,
  );
}

export function getComboboxInputAttributes(
  options: ComboboxOptions,
  baseId: string,
  ids: InputIds,
  state: SelectState,
  parts: InputParts = {},
) {
  const o = resolveSelectOptions(options);
  return {
    ...getPopupFieldAttributes(o, baseId, ids, state, parts),
    "aria-autocomplete": "list" as const,
    "aria-required": o.required ? ("true" as const) : undefined,
    autoComplete: "off" as const,
    disabled: o.disabled,
    readOnly: o.readOnly,
  };
}

/** Lower case and without accents, so "sao" finds "São Paulo". */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export const COMBOBOX_MATCH_MODES = ["contains", "startsWith"] as const;
export type ComboboxMatchMode = (typeof COMBOBOX_MATCH_MODES)[number];

/**
 * How options are filtered: a mode, your own test, or `false` when the options
 * are already filtered (e.g. by a server).
 */
export type ComboboxFilter<T extends ListboxOption = ListboxOption> =
  ComboboxMatchMode | false | ((option: T, query: string) => boolean);

export function filterOptions<T extends ListboxOption>(
  options: readonly T[],
  query: string,
  filter: ComboboxFilter<T> = "contains",
): readonly T[] {
  if (filter === false || query.trim() === "") return options;
  if (typeof filter === "function") return options.filter((option) => filter(option, query));
  const search = normalizeSearch(query.trim());
  return options.filter((option) =>
    [option.label, ...(option.keywords ?? [])].some((text) =>
      normalizeSearch(text)[filter === "contains" ? "includes" : "startsWith"](search),
    ),
  );
}

export interface ComboboxItemsConfig<T extends ListboxOption> {
  options: readonly T[];
  /** What the user typed; "" shows everything. */
  query: string;
  filter?: ComboboxFilter<T>;
  /** Show at most this many, to keep huge lists fast. */
  limit?: number;
  values: readonly string[];
  /** Leave out options that are chosen already. */
  hideSelected?: boolean;
  creatable?: boolean;
  createLabel?: (query: string) => string;
}

export const DEFAULT_CREATE_LABEL = (query: string) => `Create “${query}”`;

/** The rows of the open list, in the order shown. */
export function getComboboxItems<T extends ListboxOption>(
  config: ComboboxItemsConfig<T>,
): Array<T | ListboxOption> {
  const { options, query, filter, limit = Infinity, values, hideSelected, creatable } = config;
  const pool = hideSelected ? options.filter((option) => !values.includes(option.value)) : options;
  const items: Array<T | ListboxOption> = sortByGroup(filterOptions(pool, query, filter)).slice(0, limit);
  const text = query.trim();
  const search = normalizeSearch(text);
  const exists =
    values.includes(text) ||
    options.some((option) => option.value === text || normalizeSearch(option.label) === search);
  if (creatable && text && !exists) {
    const label = (config.createLabel ?? DEFAULT_CREATE_LABEL)(text);
    items.push({ value: COMBOBOX_CREATE_VALUE, label });
  }
  return items;
}

/** Splits a label into parts that do and don't match the search, to highlight them. */
export function splitMatch(label: string, query: string): Array<{ text: string; match: boolean }> {
  const search = normalizeSearch(query.trim());
  if (!search) return [{ text: label, match: false }];
  // Removing accents can change the length, so remember which letter each position came from.
  const chars = [...label];
  const origin: number[] = [];
  let plain = "";
  chars.forEach((char, i) => {
    const normalized = normalizeSearch(char);
    for (let n = 0; n < normalized.length; n++) origin.push(i);
    plain += normalized;
  });
  const at = plain.indexOf(search);
  if (at === -1) return [{ text: label, match: false }];
  const start = origin[at]!;
  const end = origin[at + search.length - 1]! + 1;
  return [
    { text: chars.slice(0, start).join(""), match: false },
    { text: chars.slice(start, end).join(""), match: true },
    { text: chars.slice(end).join(""), match: false },
  ].filter((part) => part.text !== "");
}

export type ComboboxKeyAction =
  | { type: "open"; focus: "selected" | "last" }
  | { type: "move"; move: ListboxMove }
  | { type: "choose" }
  | { type: "leave" }
  | { type: "clear" }
  /** Backspace in an empty field: remove the last chip. */
  | { type: "removeLast" };

/** What a key does; null leaves it to the text field. Call preventDefault for everything but "leave". */
export function getComboboxKeyAction(
  event: FieldKeyEvent & { readonly isComposing?: boolean },
  state: {
    open: boolean;
    activeIndex: number;
    /** The text in the field. */
    text: string;
    multiple: boolean;
    hasValue: boolean;
    clearable: boolean;
  },
): ComboboxKeyAction | null {
  // Composing: Enter confirms a Chinese or Japanese word, it doesn't choose an option.
  if (event.isComposing) return null;
  const { key } = event;
  if (key === "Backspace" && state.multiple && state.text === "" && state.hasValue)
    return { type: "removeLast" };
  if (!state.open) {
    if (key === Keys.ArrowDown) return { type: "open", focus: "selected" };
    if (key === Keys.ArrowUp) return { type: "open", focus: "last" };
    if (key === Keys.Escape && state.clearable && (state.hasValue || state.text)) return { type: "clear" };
    return null;
  }
  if (key === Keys.Tab) return { type: "leave" };
  if (key === Keys.Enter) return state.activeIndex >= 0 ? { type: "choose" } : null;
  const move = getListboxMove(key);
  return move && { type: "move", move };
}
