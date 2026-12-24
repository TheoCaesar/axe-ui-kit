import { cx } from "../utils/cx";
import { delay } from "../utils/timer";
import type { EventSource } from "../utils/events";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Chip, also called a tag: a small label that can do something.
 *
 *   a label        nothing to press                     "Design"
 *   an action      a button or a link                   "Add to calendar"
 *   a filter       a button that is on or off           "✓ In stock"
 *   removable      any of these with a × button         "design ×"
 *
 * Anatomy:
 *
 *   span.nexa-chip                      variant, colour, size, shape and state classes
 *     span|button|a.nexa-chip__main     what is pressed; aria-pressed for a filter
 *       span.nexa-chip__start           optional icon or avatar
 *       svg.nexa-chip__check            the tick of a chosen filter, in place of the icon
 *       span.nexa-chip__label
 *     button.nexa-chip__remove          optional ×, next to the main button and never inside it
 *
 *   div.nexa-chip-group                 role="group": a row of chips, with an optional choice
 *
 * Keyboard: Tab goes to every button, Enter and Space press it. Delete and
 * Backspace on a chip remove it, and focus then moves to its neighbour.
 */

export const CHIP_VARIANTS = ["subtle", "solid", "outline"] as const;
export const CHIP_COLORS = ["neutral", "primary", "accent", "success", "warning", "danger", "info"] as const;
export const CHIP_SIZES = ["sm", "md", "lg"] as const;
export const CHIP_SHAPES = ["pill", "rounded"] as const;
export const CHIP_GROUP_SELECTIONS = ["none", "single", "multiple"] as const;
export const CHIP_GROUP_OVERFLOWS = ["wrap", "scroll"] as const;

export type ChipVariant = (typeof CHIP_VARIANTS)[number];
export type ChipColor = (typeof CHIP_COLORS)[number];
export type ChipSize = (typeof CHIP_SIZES)[number];
export type ChipShape = (typeof CHIP_SHAPES)[number];
export type ChipGroupSelection = (typeof CHIP_GROUP_SELECTIONS)[number];
export type ChipGroupOverflow = (typeof CHIP_GROUP_OVERFLOWS)[number];

/** The options a ChipGroup can set for all its chips. */
export interface ChipLook {
  variant?: ChipVariant;
  color?: ChipColor;
  size?: ChipSize;
  /** Fully round ends, or slightly round corners like a tag. */
  shape?: ChipShape;
  /** A thin line around a subtle chip, for a place where its colour alone is not enough. */
  bordered?: boolean;
}

export interface ChipOptions extends ChipLook {
  disabled?: boolean;
}

export type ResolvedChipOptions = Required<ChipOptions>;

export const CHIP_DEFAULTS: ResolvedChipOptions = {
  variant: "subtle",
  color: "neutral",
  size: "md",
  shape: "pill",
  bordered: false,
  disabled: false,
};

export const CHIP_CLASS = "nexa-chip";
export const CHIP_GROUP_CLASS = "nexa-chip-group";

export function resolveChipOptions(options: ChipOptions = {}): ResolvedChipOptions {
  return resolveOptions(CHIP_DEFAULTS, options);
}

export interface ChipState {
  /** It can be pressed: an action, a link or a filter. */
  interactive?: boolean;
  selected?: boolean;
  removable?: boolean;
}

export function getChipClassName(options: ChipOptions = {}, state: ChipState = {}): string {
  const o = resolveChipOptions(options);
  return cx(
    CHIP_CLASS,
    `${CHIP_CLASS}--${o.variant}`,
    `${CHIP_CLASS}--${o.color}`,
    `${CHIP_CLASS}--${o.size}`,
    `${CHIP_CLASS}--${o.shape}`,
    state.interactive && `${CHIP_CLASS}--interactive`,
    state.selected && `${CHIP_CLASS}--selected`,
    state.removable && `${CHIP_CLASS}--removable`,
    o.bordered && `${CHIP_CLASS}--bordered`,
    o.disabled && `${CHIP_CLASS}--disabled`,
  );
}

export interface ChipIds {
  label: string;
  remove: string;
}

export function getChipIds(baseId: string): ChipIds {
  return { label: `${baseId}-label`, remove: `${baseId}-remove` };
}

/**
 * The × button is named "Remove" plus the text of the chip, by pointing at
 * itself and at the label. So it is right for any content, in any language.
 */
export function getChipRemoveAttributes(ids: ChipIds, label: string, disabled = false) {
  return {
    type: "button" as const,
    id: ids.remove,
    "aria-label": label,
    "aria-labelledby": `${ids.remove} ${ids.label}`,
    disabled,
  };
}

/** Does this key remove the focused chip? */
export function isChipRemoveKey(key: string): boolean {
  return key === "Delete" || key === "Backspace";
}

/** Path data (24×24 grid, 2px stroke) of the tick and the ×. */
export const CHIP_CHECK_ICON_PATH = "M5 12.5l4.5 4.5L19 7.5";
export const CHIP_REMOVE_ICON_PATH = "M17 7 7 17M7 7l10 10";

// ---------- ChipGroup ----------

export interface ChipGroupOptions extends ChipLook {
  /** Lets people choose chips: one, or as many as they like. */
  selection?: ChipGroupSelection;
  /** The last chosen chip can be switched off again. */
  allowEmpty?: boolean;
  /** Chips that don't fit go to the next line, or the row scrolls sideways. */
  overflow?: ChipGroupOverflow;
  /** Switches off every chip. */
  disabled?: boolean;
}

export interface ResolvedChipGroupOptions extends ChipLook {
  selection: ChipGroupSelection;
  allowEmpty: boolean;
  overflow: ChipGroupOverflow;
  disabled: boolean;
}

export const CHIP_GROUP_DEFAULTS = {
  selection: "none",
  allowEmpty: true,
  overflow: "wrap",
  disabled: false,
} as const satisfies ResolvedChipGroupOptions;

export function getChipGroupClassName(options: ChipGroupOptions = {}): string {
  return cx(CHIP_GROUP_CLASS, `${CHIP_GROUP_CLASS}--${options.overflow ?? CHIP_GROUP_DEFAULTS.overflow}`);
}

/** The chosen values after a press on `value`. Returns the same list when nothing changes. */
export function toggleChipValue(
  selected: readonly string[],
  value: string,
  options: ChipGroupOptions = {},
): readonly string[] {
  const selection = options.selection ?? CHIP_GROUP_DEFAULTS.selection;
  if (selection === "none") return selected;
  if (selected.includes(value)) {
    if (options.allowEmpty === false && selected.length === 1) return selected;
    return selected.filter((one) => one !== value);
  }
  return selection === "single" ? [value] : [...selected, value];
}

interface ChipElement {
  readonly isConnected: boolean;
  querySelector(selector: string): unknown;
}

/** The parts of the group's HTMLElement used here. */
export interface ChipGroupElement extends EventSource {
  querySelectorAll(selector: string): ArrayLike<unknown>;
  focus(options?: { preventScroll?: boolean }): void;
  readonly ownerDocument: { readonly activeElement: unknown; readonly body: unknown };
}

declare const MutationObserver: new (callback: () => void) => {
  observe(target: unknown, options: { childList: boolean; subtree: boolean }): void;
  disconnect(): void;
};

/**
 * Keeps keyboard focus in the group when a chip is removed. The browser would
 * drop it, and the next Tab would start at the top of the page. Focus goes to
 * the chip that takes the removed one's place, else to the one before it, else
 * to the group itself (which needs tabindex="-1" for that).
 *
 * It watches the page rather than the × button, so it also works when the app
 * removes the chip later, for example after a server has answered.
 */
export function attachChipGroup(group: ChipGroupElement): () => void {
  const getChips = () => Array.from(group.querySelectorAll(`.${CHIP_CLASS}`)) as ChipElement[];
  let focused: { chip: ChipElement; index: number } | null = null;
  let cancelForget: (() => void) | undefined;

  const onFocusIn = (event: { target: { closest(selector: string): unknown } }) => {
    cancelForget?.();
    const chip = event.target.closest(`.${CHIP_CLASS}`) as ChipElement | null;
    focused = chip && { chip, index: getChips().indexOf(chip) };
  };
  // Some browsers also send this for a removed chip. The observer runs before the timer, so it still knows.
  const onFocusOut = () => {
    cancelForget?.();
    cancelForget = delay(() => (focused = null), 0);
  };
  const observer = new MutationObserver(() => {
    if (!focused) return;
    if (focused.chip.isConnected) {
      focused.index = getChips().indexOf(focused.chip);
      return;
    }
    const { activeElement, body } = group.ownerDocument;
    const { index } = focused;
    focused = null;
    if (activeElement && activeElement !== body) return;
    const chips = getChips();
    const next = chips[Math.min(index, chips.length - 1)];
    const target = (next?.querySelector("button:not(:disabled), a[href]") ?? group) as ChipGroupElement;
    target.focus({ preventScroll: target === group });
  });

  group.addEventListener("focusin", onFocusIn);
  group.addEventListener("focusout", onFocusOut);
  observer.observe(group, { childList: true, subtree: true });
  return () => {
    cancelForget?.();
    observer.disconnect();
    group.removeEventListener("focusin", onFocusIn);
    group.removeEventListener("focusout", onFocusOut);
  };
}
