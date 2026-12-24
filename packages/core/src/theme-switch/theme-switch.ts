import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { resolveOptions } from "../utils/resolve";
import { readStorage, writeStorage } from "../utils/storage";

/**
 * Headless ThemeSwitch: light, dark, or what the computer is set to.
 *
 *   fieldset.nexa-theme-switch            "segmented": radio buttons that look like a switch
 *     legend                              visually hidden
 *     label.nexa-theme-switch__option
 *       input[type=radio]                 visually hidden
 *       svg + span.nexa-theme-switch__label
 *
 *   button.nexa-theme-switch--toggle      "toggle": one button, every press goes to the next
 *
 * The choice is kept in the browser and shared by all switches on the page and
 * in other tabs. `getThemeInitScript` sets the theme before the page is drawn.
 */

export const COLOR_MODES = ["light", "system", "dark"] as const;
export const THEME_SWITCH_VARIANTS = ["segmented", "toggle"] as const;
export const THEME_SWITCH_SIZES = ["sm", "md", "lg"] as const;
/** "system" follows the setting of the computer. */
export type ColorMode = (typeof COLOR_MODES)[number];
export type ThemeSwitchVariant = (typeof THEME_SWITCH_VARIANTS)[number];
export type ThemeSwitchSize = (typeof THEME_SWITCH_SIZES)[number];

export interface ThemeSwitchOptions {
  variant?: ThemeSwitchVariant;
  size?: ThemeSwitchSize;
  /** Shows the names next to the icons. */
  showLabels?: boolean;
  /** Offers "System" too. */
  includeSystem?: boolean;
  /** A thin line around it. */
  bordered?: boolean;
}
export const THEME_SWITCH_DEFAULTS: Required<ThemeSwitchOptions> = {
  variant: "segmented",
  size: "md",
  showLabels: false,
  includeSystem: true,
  bordered: false,
};
export const THEME_SWITCH_CLASS = "nexa-theme-switch";
export const THEME_STORAGE_KEY = "nexa-theme";
export const THEME_ATTRIBUTE = "data-nexa-theme";

export type ThemeSwitchLabels = Record<ColorMode | "group", string>;
export const THEME_SWITCH_LABELS: ThemeSwitchLabels = {
  group: "Theme",
  light: "Light",
  system: "System",
  dark: "Dark",
};
export const COLOR_MODE_ICON_PATHS: Record<ColorMode, string> = {
  light:
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  system: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 20h8M12 16v4",
  dark: "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z",
};

export function getThemeSwitchClassName(options: ThemeSwitchOptions = {}): string {
  const o = resolveOptions(THEME_SWITCH_DEFAULTS, options);
  return cx(
    THEME_SWITCH_CLASS,
    `${THEME_SWITCH_CLASS}--${o.variant}`,
    `${THEME_SWITCH_CLASS}--${o.size}`,
    o.showLabels && `${THEME_SWITCH_CLASS}--labels`,
    o.bordered && `${THEME_SWITCH_CLASS}--bordered`,
  );
}

export function getColorModes(includeSystem = true): readonly ColorMode[] {
  return includeSystem ? COLOR_MODES : COLOR_MODES.filter((mode) => mode !== "system");
}

/** The one after `mode`, and after the last the first. */
export function getNextColorMode(mode: ColorMode, includeSystem = true): ColorMode {
  const modes = getColorModes(includeSystem);
  return modes[(modes.indexOf(mode) + 1) % modes.length]!;
}

export interface ThemeRoot {
  setAttribute(name: string, value: string): void;
}
interface DarkQuery extends EventSource {
  readonly matches: boolean;
}
const host = globalThis as unknown as Partial<EventSource> & {
  document?: { readonly documentElement: ThemeRoot };
  matchMedia?: (query: string) => DarkQuery;
};

const isColorMode = (value: unknown): value is ColorMode => COLOR_MODES.includes(value as ColorMode);

export interface ThemeStoreOptions {
  /** The name under which the browser remembers the choice. `null`: don't remember it. */
  storageKey?: string | null;
  /** The mode of someone who has not chosen yet. */
  defaultMode?: ColorMode;
  /** The element that gets `data-nexa-theme`, or a function that finds it. Default: the whole page. */
  root?: ThemeRoot | null | (() => ThemeRoot | null | undefined);
}

export interface ThemeStore {
  getMode(): ColorMode;
  /** What is on screen: "system" is already worked out. */
  getTheme(): "light" | "dark";
  setMode(mode: ColorMode): void;
  /** Sets the theme on the page and keeps it up to date. Calls back when it changes. Returns the cleanup. */
  subscribe(callback: () => void): () => void;
}

/** Stores with the same key tell each other, so two switches on one page never disagree. */
type Listener = (mode?: ColorMode) => void;
const stores = new Map<string, Set<Listener>>();

export function createThemeStore(options: ThemeStoreOptions = {}): ThemeStore {
  const { storageKey = THEME_STORAGE_KEY, defaultMode = "system", root } = options;
  const listeners = (storageKey !== null && stores.get(storageKey)) || new Set<Listener>();
  if (storageKey !== null) stores.set(storageKey, listeners);

  const read = () => {
    const stored = readStorage(storageKey);
    return isColorMode(stored) ? stored : null;
  };
  let mode = read() ?? defaultMode;
  const query = () => host.matchMedia?.("(prefers-color-scheme: dark)");
  const getTheme = () => (mode === "system" ? (query()?.matches ? "dark" : "light") : mode);

  return {
    getMode: () => mode,
    getTheme,
    setMode(next) {
      mode = next;
      writeStorage(storageKey, next);
      for (const listener of [...listeners]) listener(next);
    },
    subscribe(callback) {
      const apply = () => {
        const own = typeof root === "function" ? root() : root;
        const element = own ?? host.document?.documentElement;
        element?.setAttribute(THEME_ATTRIBUTE, getTheme());
      };
      const update = (next?: ColorMode) => {
        mode = next ?? read() ?? mode;
        apply();
        callback();
      };
      const onStorage = (event: { readonly key: string | null }) => {
        if (event.key === storageKey) update();
      };
      const onSystem = () => update();
      const dark = query();
      apply();
      listeners.add(update);
      dark?.addEventListener("change", onSystem);
      host.addEventListener?.("storage", onStorage);
      return () => {
        listeners.delete(update);
        dark?.removeEventListener("change", onSystem);
        host.removeEventListener?.("storage", onStorage);
      };
    },
  };
}

/**
 * JavaScript for a `<script>` in the `<head>`. It sets the theme before the
 * page is drawn, so a dark page never flashes white.
 */
export function getThemeInitScript(
  storageKey: string = THEME_STORAGE_KEY,
  defaultMode: ColorMode = "system",
): string {
  // "<" is escaped so that no name can end the script early.
  const text = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");
  return `(function(){var m;try{m=localStorage.getItem(${text(storageKey)})}catch(e){}if(m!=="light"&&m!=="dark"&&m!=="system")m=${text(defaultMode)};if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("${THEME_ATTRIBUTE}",m)})()`;
}
