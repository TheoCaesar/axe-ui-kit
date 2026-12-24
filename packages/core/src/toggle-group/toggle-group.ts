import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { attachRovingFocus, type RovingContainer } from "../utils/roving-focus";

/**
 * Headless Toggle and ToggleGroup: buttons that stay pressed. A group chooses
 * one (left, centre or right) or several (bold, italic).
 *
 * Anatomy:
 *
 *   div.nexa-toggle-group              role="radiogroup" or "group"
 *     button.nexa-toggle               role="radio" + aria-checked, or aria-pressed
 *   button.nexa-toggle                 also on its own
 *
 * When exactly one must be on, the group is a set of radio buttons: the arrow
 * keys choose. In all other cases they only move, and Space or Enter presses.
 * https://www.w3.org/WAI/ARIA/apg/patterns/button/ and …/radio/
 */

export const TOGGLE_SIZES = ["sm", "md", "lg"] as const;
export const TOGGLE_GROUP_VARIANTS = ["outline", "segmented", "ghost"] as const;
export const TOGGLE_COLORS = ["neutral", "primary", "accent"] as const;
export const TOGGLE_GROUP_SELECTIONS = ["single", "multiple"] as const;
export const TOGGLE_GROUP_ORIENTATIONS = ["horizontal", "vertical"] as const;

export type ToggleSize = (typeof TOGGLE_SIZES)[number];
/** "outline": joined buttons with a border. "segmented": a sunken track. "ghost": no box, for toolbars. */
export type ToggleGroupVariant = (typeof TOGGLE_GROUP_VARIANTS)[number];
export type ToggleVariant = "outline" | "ghost";
/** Colour of a button that is on. */
export type ToggleColor = (typeof TOGGLE_COLORS)[number];
export type ToggleGroupSelection = (typeof TOGGLE_GROUP_SELECTIONS)[number];
export type ToggleGroupOrientation = (typeof TOGGLE_GROUP_ORIENTATIONS)[number];

export interface ToggleOptions {
  variant?: ToggleVariant;
  size?: ToggleSize;
  color?: ToggleColor;
}

export interface ToggleGroupOptions {
  variant?: ToggleGroupVariant;
  size?: ToggleSize;
  color?: ToggleColor;
  orientation?: ToggleGroupOrientation;
  /** "single": at most one is on. "multiple": any number. */
  selection?: ToggleGroupSelection;
  /** May the last one be switched off? `false` with a single choice makes them radio buttons. */
  allowEmpty?: boolean;
  /** As wide as the space there is, with equal buttons. */
  fullWidth?: boolean;
  /** The arrow keys go round from the last button to the first. */
  loop?: boolean;
  disabled?: boolean;
}

export type ResolvedToggleGroupOptions = Required<ToggleGroupOptions>;

export const TOGGLE_DEFAULTS: Required<ToggleOptions> = { variant: "ghost", size: "md", color: "neutral" };
export const TOGGLE_GROUP_DEFAULTS: ResolvedToggleGroupOptions = {
  variant: "outline",
  size: "md",
  color: "neutral",
  orientation: "horizontal",
  selection: "single",
  allowEmpty: true,
  fullWidth: false,
  loop: true,
  disabled: false,
};

export const TOGGLE_CLASS = "nexa-toggle";
export const TOGGLE_GROUP_CLASS = "nexa-toggle-group";

export function resolveToggleGroupOptions(options: ToggleGroupOptions = {}): ResolvedToggleGroupOptions {
  return resolveOptions(TOGGLE_GROUP_DEFAULTS, options);
}

/** Classes of a toggle on its own. */
export function getToggleClassName(options: ToggleOptions = {}): string {
  const o = resolveOptions(TOGGLE_DEFAULTS, options);
  return cx(
    TOGGLE_CLASS,
    `${TOGGLE_CLASS}--${o.variant}`,
    `${TOGGLE_CLASS}--${o.size}`,
    `${TOGGLE_CLASS}--${o.color}`,
  );
}

export function getToggleGroupClassName(options: ToggleGroupOptions = {}): string {
  const o = resolveToggleGroupOptions(options);
  return cx(
    TOGGLE_GROUP_CLASS,
    `${TOGGLE_GROUP_CLASS}--${o.variant}`,
    `${TOGGLE_GROUP_CLASS}--${o.orientation}`,
    o.fullWidth && `${TOGGLE_GROUP_CLASS}--full-width`,
  );
}

/** Classes of a button in a group. The group's CSS draws the box, so only size and colour matter. */
export function getToggleGroupItemClassName(options: ToggleGroupOptions = {}): string {
  const { size, color } = resolveToggleGroupOptions(options);
  return getToggleClassName({ variant: "ghost", size, color });
}

/** Exactly one is always on, so the buttons are radio buttons. */
export function isToggleRadioGroup(options: ToggleGroupOptions = {}): boolean {
  const o = resolveToggleGroupOptions(options);
  return o.selection === "single" && !o.allowEmpty;
}

export function getToggleGroupAttributes(options: ToggleGroupOptions = {}) {
  const o = resolveToggleGroupOptions(options);
  const radio = isToggleRadioGroup(o);
  return {
    role: radio ? ("radiogroup" as const) : ("group" as const),
    // Only a radio group may have this.
    "aria-orientation": radio ? o.orientation : undefined,
    "aria-disabled": o.disabled ? ("true" as const) : undefined,
  };
}

export function getToggleItemAttributes(on: boolean, options: ToggleGroupOptions = {}) {
  const radio = isToggleRadioGroup(options);
  const state = on ? ("true" as const) : ("false" as const);
  return {
    role: radio ? ("radio" as const) : undefined,
    "aria-checked": radio ? state : undefined,
    "aria-pressed": radio ? undefined : state,
    "data-state": on ? ("on" as const) : ("off" as const),
  };
}

/** The new values after pressing a button. Returns the same list when nothing changes. */
export function toggleGroupValue(
  values: readonly string[],
  value: string,
  options: ToggleGroupOptions = {},
): readonly string[] {
  const { selection, allowEmpty } = resolveToggleGroupOptions(options);
  if (values.includes(value)) {
    if (values.length === 1 && !allowEmpty) return values;
    return values.filter((v) => v !== value);
  }
  return selection === "single" ? [value] : [...values, value];
}

/** Arrow keys for a group. In a radio group moving also presses. Returns the cleanup. */
export function attachToggleGroup(
  group: RovingContainer,
  getOptions: () => ToggleGroupOptions,
  isRtl: () => boolean = () => false,
): () => void {
  return attachRovingFocus(group, {
    selector: `.${TOGGLE_CLASS}`,
    getOrientation: () => {
      const { orientation } = resolveToggleGroupOptions(getOptions());
      // Radio buttons listen to all four arrow keys.
      return isToggleRadioGroup(getOptions()) ? "both" : orientation;
    },
    getLoop: () => resolveToggleGroupOptions(getOptions()).loop,
    isRtl,
    onMove: (item) => {
      if (isToggleRadioGroup(getOptions())) (item as unknown as { click(): void }).click();
    },
  });
}
