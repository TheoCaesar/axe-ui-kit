import { getInputClassName, getInputIds, getInputNativeAttributes } from "../input/input";
import type { InputIds, InputOptions, InputParts, InputSize, InputVariant } from "../input/input";
import { getListboxId, getOptionId, type ListboxMove } from "../listbox/listbox";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Select: pick one or more values from a list. For long lists that
 * need searching use Combobox. Follows the APG "select-only combobox":
 * https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/
 *
 * Anatomy. The field looks like an Input, so it uses the Input's classes:
 *
 *   div.nexa-input.nexa-select
 *     span.nexa-input__label
 *     div.nexa-input__control                the visible box
 *       span.nexa-input__prefix              optional slot
 *       div.nexa-select__trigger             role="combobox", the focusable part; covers the whole box
 *         span.nexa-select__value | span.nexa-select__placeholder
 *       span.nexa-input__spinner             while loading
 *       button.nexa-select__clear            when clearable and there is a value
 *       span.nexa-select__chevron
 *     div.nexa-input__footer                 helper or error text
 *   div.nexa-listbox                         see listbox.ts
 *
 * Keyboard, closed: Enter, Space and arrows open; typing opens and jumps.
 * Open: arrows, Home/End, PageUp/PageDown and typing move; Enter/Space choose;
 * Tab chooses and moves on; Escape closes.
 */

export interface SelectOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  loading?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
  /** Choose several values. The list then stays open after a choice. */
  multiple?: boolean;
}

export type ResolvedSelectOptions = Required<SelectOptions>;

export const SELECT_DEFAULTS: ResolvedSelectOptions = {
  variant: "outline",
  size: "md",
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
  loading: false,
  clearable: false,
  fullWidth: false,
  multiple: false,
};

export const SELECT_CLASS = "nexa-select";

export function resolveSelectOptions(options: SelectOptions = {}): ResolvedSelectOptions {
  return resolveOptions(SELECT_DEFAULTS, options);
}

export function getSelectClassName(options: SelectOptions = {}): string {
  return cx(getInputClassName(options), SELECT_CLASS);
}

/** Can the user open the list? */
export function isSelectLocked(options: SelectOptions = {}): boolean {
  const o = resolveSelectOptions(options);
  return o.disabled || o.readOnly;
}

export function isSelectClearVisible(options: SelectOptions, values: readonly string[]): boolean {
  return resolveSelectOptions(options).clearable && !isSelectLocked(options) && values.length > 0;
}

/** Ids of the field's parts. `ids.input` is the focusable element. */
export function getSelectIds(baseId: string): InputIds {
  return getInputIds(baseId);
}

export interface SelectState {
  open: boolean;
  activeIndex: number;
}

/** ARIA shared by the select's trigger and the combobox's text field. */
export function getPopupFieldAttributes(
  options: InputOptions,
  baseId: string,
  ids: InputIds,
  state: SelectState,
  parts: InputParts = {},
) {
  const native = getInputNativeAttributes(options, ids, parts);
  return {
    id: ids.input,
    role: "combobox" as const,
    "aria-haspopup": "listbox" as const,
    "aria-expanded": state.open ? ("true" as const) : ("false" as const),
    "aria-controls": state.open ? getListboxId(baseId) : undefined,
    "aria-activedescendant":
      state.open && state.activeIndex >= 0 ? getOptionId(baseId, state.activeIndex) : undefined,
    "aria-invalid": native["aria-invalid"],
    "aria-describedby": native["aria-describedby"],
    "aria-busy": native["aria-busy"],
  };
}

export function getSelectTriggerAttributes(
  options: SelectOptions,
  baseId: string,
  ids: InputIds,
  state: SelectState,
  parts: InputParts & { label?: boolean } = {},
) {
  const o = resolveSelectOptions(options);
  return {
    ...getPopupFieldAttributes(o, baseId, ids, state, parts),
    // A disabled field leaves the Tab order, like a native one.
    tabIndex: o.disabled ? undefined : (0 as const),
    "aria-labelledby": parts.label ? ids.label : undefined,
    "aria-required": o.required ? ("true" as const) : undefined,
    "aria-readonly": o.readOnly ? ("true" as const) : undefined,
    "aria-disabled": o.disabled ? ("true" as const) : undefined,
  };
}

/** The default text for what isn't named in the field. */
export function getMoreText(count: number): string {
  return `& ${count} more`;
}

/** "Red, Green & 2 more": the chosen labels, cut off after `max`. */
export function getSelectText(labels: readonly string[], max = Infinity, more = getMoreText): string {
  const named = labels.slice(0, max).join(", ");
  const hidden = labels.length - max;
  return hidden > 0 ? `${named} ${more(hidden)}`.trim() : named;
}

export type SelectKeyAction =
  | { type: "open"; focus: "selected" | "first" | "last" }
  | { type: "move"; move: ListboxMove }
  | { type: "choose" }
  /** Tab: choose (single select only), close, and let the browser move focus. */
  | { type: "leave" }
  | { type: "search"; char: string };

export interface FieldKeyEvent {
  readonly key: string;
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
}

/** What a key does. Call preventDefault for everything but "leave". Escape is handled by openLayer. */
export function getSelectKeyAction(
  event: FieldKeyEvent,
  state: { open: boolean; typing: boolean },
): SelectKeyAction | null {
  const { key } = event;
  const isChar = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
  if (isChar && (key !== Keys.Space || state.typing)) return { type: "search", char: key };

  if (!state.open) {
    if (key === Keys.Home) return { type: "open", focus: "first" };
    if (key === Keys.End) return { type: "open", focus: "last" };
    const opens = [Keys.Enter, Keys.Space, Keys.ArrowDown, Keys.ArrowUp] as string[];
    return opens.includes(key) ? { type: "open", focus: "selected" } : null;
  }
  if (key === Keys.Tab) return { type: "leave" };
  if (key === Keys.Enter || key === Keys.Space || (key === Keys.ArrowUp && event.altKey)) {
    return { type: "choose" };
  }
  const move = getListboxMove(key) ?? (key === Keys.Home ? "first" : key === Keys.End ? "last" : null);
  return move && { type: "move", move };
}

/** Arrow and page keys, the same in Select and Combobox. */
export function getListboxMove(key: string): ListboxMove | null {
  if (key === Keys.ArrowDown) return "next";
  if (key === Keys.ArrowUp) return "prev";
  if (key === "PageDown") return "pageDown";
  if (key === "PageUp") return "pageUp";
  return null;
}
