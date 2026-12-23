import { getBadgeText } from "../badge/badge";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Tabs, following the APG tabs pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 *
 * Anatomy:
 *
 *   div.nexa-tabs                       root, modifier classes
 *     div.nexa-tabs__list               role="tablist"
 *       button.nexa-tabs__tab           role="tab", one per tab
 *         span.nexa-tabs__icon          optional icon (decorative, aria-hidden)
 *         span.nexa-tabs__label         the text (may be left out for icon-only tabs)
 *         span.nexa-tabs__badge         optional count or status, e.g. "3" or "99+"
 *     div.nexa-tabs__panel              role="tabpanel", one per tab
 *
 * Keyboard: only the active tab is in the Tab order ("roving tabindex").
 * Arrow keys move between tabs (Left/Right, or Up/Down when vertical), Home
 * and End jump to the ends, disabled tabs are skipped. With automatic
 * activation, moving focus also selects; with manual activation the user
 * presses Enter or Space (a native button click) to select.
 */

export const TABS_VARIANTS = ["line", "enclosed", "pills", "square"] as const;
export const TABS_RADII = ["none", "sm", "md", "lg", "full"] as const;
export const TABS_SIZES = ["sm", "md", "lg"] as const;
export const TABS_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const TABS_ACTIVATION_MODES = ["automatic", "manual"] as const;
export const TABS_ICON_POSITIONS = ["start", "end", "top", "bottom"] as const;

export type TabsVariant = (typeof TABS_VARIANTS)[number];
export type TabsRadius = (typeof TABS_RADII)[number];
export type TabsSize = (typeof TABS_SIZES)[number];
export type TabsOrientation = (typeof TABS_ORIENTATIONS)[number];
export type TabsActivationMode = (typeof TABS_ACTIVATION_MODES)[number];
/** Where a tab's icon sits relative to its label (MUI's iconPosition). */
export type TabsIconPosition = (typeof TABS_ICON_POSITIONS)[number];
export type TextDirection = "ltr" | "rtl";

export interface TabsOptions {
  variant?: TabsVariant;
  size?: TabsSize;
  orientation?: TabsOrientation;
  /** "automatic": arrow keys select. "manual": arrow keys only move focus; Enter/Space selects. */
  activationMode?: TabsActivationMode;
  /** Tabs share the full width of the list. */
  fitted?: boolean;
  /** Where icons sit relative to labels, for every tab. */
  iconPosition?: TabsIconPosition;
  /** Arrow keys wrap around from the last tab to the first. */
  loop?: boolean;
  /** Reading direction; in "rtl", ArrowLeft means "next". */
  dir?: TextDirection;
}

export type ResolvedTabsOptions = Required<TabsOptions>;

export const TABS_DEFAULTS: ResolvedTabsOptions = {
  variant: "line",
  size: "md",
  orientation: "horizontal",
  activationMode: "automatic",
  fitted: false,
  iconPosition: "start",
  loop: true,
  dir: "ltr",
};

export const TABS_CLASS = "nexa-tabs";

export function resolveTabsOptions(options: TabsOptions = {}): ResolvedTabsOptions {
  return resolveOptions(TABS_DEFAULTS, options);
}

export function getTabsClassName(options: TabsOptions = {}): string {
  const o = resolveTabsOptions(options);
  return cx(
    TABS_CLASS,
    `${TABS_CLASS}--${o.variant}`,
    `${TABS_CLASS}--${o.size}`,
    `${TABS_CLASS}--${o.orientation}`,
    o.fitted && `${TABS_CLASS}--fitted`,
    o.iconPosition !== "start" && `${TABS_CLASS}--icon-${o.iconPosition}`,
  );
}

export function getTabListAttributes(options: TabsOptions = {}) {
  const o = resolveTabsOptions(options);
  return {
    role: "tablist" as const,
    "aria-orientation": o.orientation,
    "data-orientation": o.orientation,
  };
}

/**
 * The rounding of the tabs as a CSS value: a name from the kit, a number of px,
 * or a CSS size such as "0.4rem". Undefined leaves it to the variant.
 */
export function getTabsRadius(radius: TabsRadius | (string & {}) | number | undefined): string | undefined {
  if (radius === undefined || radius === "") return undefined;
  if (radius === "none") return "0px";
  if ((TABS_RADII as readonly unknown[]).includes(radius)) return `var(--nexa-radius-${radius})`;
  return Number.isNaN(Number(radius)) ? String(radius) : `${radius}px`;
}

/** Makes a tab value safe to use inside an id ("Account settings" → "Account-settings"). */
function toIdPart(value: string): string {
  return value.replace(/[^\w-]/g, "-");
}

export interface TabIds {
  tab: string;
  panel: string;
}

/** Ids for the tab and the panel that belong to one value. */
export function getTabIds(baseId: string, value: string): TabIds {
  const part = toIdPart(value);
  return { tab: `${baseId}-tab-${part}`, panel: `${baseId}-panel-${part}` };
}

export interface TabState {
  selected: boolean;
  disabled?: boolean;
  /** True for the one tab that is in the page's Tab order. */
  focusable: boolean;
  /**
   * The tab shows only an icon. It then needs an aria-label, because the
   * icon is decorative and the tab would otherwise have no name.
   */
  iconOnly?: boolean;
}

export function getTabClassName(state: TabState): string {
  return cx(
    `${TABS_CLASS}__tab`,
    state.selected && `${TABS_CLASS}__tab--selected`,
    state.disabled && `${TABS_CLASS}__tab--disabled`,
    state.iconOnly && `${TABS_CLASS}__tab--icon-only`,
  );
}

export function getTabAttributes(state: TabState, ids: TabIds) {
  return {
    type: "button" as const,
    role: "tab" as const,
    id: ids.tab,
    "aria-selected": state.selected ? ("true" as const) : ("false" as const),
    "aria-controls": ids.panel,
    tabIndex: state.focusable ? 0 : -1,
    disabled: !!state.disabled,
    "data-state": state.selected ? ("active" as const) : ("inactive" as const),
  };
}

/**
 * Attributes for a panel. The panel itself is focusable (tabIndex 0), as the
 * APG recommends, so keyboard users can reach content without focusable
 * elements; inactive panels are `hidden`.
 */
export function getTabPanelAttributes(selected: boolean, ids: TabIds) {
  return {
    role: "tabpanel" as const,
    id: ids.panel,
    "aria-labelledby": ids.tab,
    tabIndex: 0,
    hidden: !selected,
    "data-state": selected ? ("active" as const) : ("inactive" as const),
  };
}

export type TabsKeyAction = "next" | "prev" | "first" | "last";

/** Translates a key press in the tab list into a movement, or null for keys we ignore. */
export function getTabsKeyAction(key: string, options: TabsOptions = {}): TabsKeyAction | null {
  const o = resolveTabsOptions(options);
  if (key === Keys.Home) return "first";
  if (key === Keys.End) return "last";
  if (o.orientation === "vertical") {
    if (key === Keys.ArrowDown) return "next";
    if (key === Keys.ArrowUp) return "prev";
    return null;
  }
  const forward = o.dir === "rtl" ? Keys.ArrowLeft : Keys.ArrowRight;
  const backward = o.dir === "rtl" ? Keys.ArrowRight : Keys.ArrowLeft;
  if (key === forward) return "next";
  if (key === backward) return "prev";
  return null;
}

/**
 * Index of the tab to move to, skipping disabled tabs. Returns -1 when there
 * is nowhere to go (all disabled, or at an end with loop off).
 */
export function getNextTabIndex(
  tabs: ReadonlyArray<{ disabled?: boolean }>,
  currentIndex: number,
  action: TabsKeyAction,
  loop = true,
): number {
  const enabled = tabs.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i !== -1);
  if (enabled.length === 0) return -1;
  if (action === "first") return enabled[0] ?? -1;
  if (action === "last") return enabled[enabled.length - 1] ?? -1;

  const step = action === "next" ? 1 : -1;
  for (let i = 1; i <= tabs.length; i++) {
    let index = currentIndex + step * i;
    if (index < 0 || index >= tabs.length) {
      if (!loop) return -1;
      index = (index + tabs.length) % tabs.length;
    }
    if (!tabs[index]?.disabled) return index === currentIndex ? -1 : index;
  }
  return -1;
}

/**
 * The value whose tab gets tabIndex 0: the selected tab if it is enabled,
 * otherwise the first enabled tab. Null when every tab is disabled.
 */
export function getFocusableTabValue(
  tabs: ReadonlyArray<{ value: string; disabled?: boolean }>,
  selected: string | null | undefined,
): string | null {
  const selectedTab = tabs.find((t) => t.value === selected && !t.disabled);
  return selectedTab?.value ?? tabs.find((t) => !t.disabled)?.value ?? null;
}

/**
 * Text for a tab badge. Numbers above `max` are capped ("99+"), like MUI's
 * Badge; strings pass through. Returns null for nothing to show (null,
 * undefined, or 0 when `showZero` is false).
 */
export function getTabBadgeText(
  value: number | string | null | undefined,
  max = 99,
  showZero = false,
): string | null {
  return getBadgeText(value, max, showZero);
}
