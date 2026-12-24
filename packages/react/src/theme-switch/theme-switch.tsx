import {
  COLOR_MODE_ICON_PATHS,
  THEME_SWITCH_CLASS,
  THEME_SWITCH_LABELS,
  VISUALLY_HIDDEN_CLASS,
  createThemeStore,
  cx,
  getColorModes,
  getNextColorMode,
  getThemeSwitchClassName,
  type ColorMode,
  type ThemeSwitchLabels,
  type ThemeSwitchOptions,
} from "@nexa-ui/core";
import { useCallback, useId, useMemo, useSyncExternalStore, type HTMLAttributes, type Ref } from "react";
import { getElement, type ElementSource } from "../utils/element-source";
import { PathIcon } from "../utils/icon";
import { useLatest } from "../utils/use-latest";

export interface UseThemeOptions {
  /** The name under which the browser remembers the choice. `null`: don't remember it. */
  storageKey?: string | null;
  /** The mode of someone who has not chosen yet. */
  defaultMode?: ColorMode;
  /** The element that gets the theme, or a ref to it. Default: the whole page. */
  target?: ElementSource;
}

/** The theme of the page, for your own switch: `const { mode, theme, setMode } = useTheme()`. */
export function useTheme({ storageKey, defaultMode = "system", target }: UseThemeOptions = {}) {
  const store = useMemo(
    () => createThemeStore({ storageKey, defaultMode, root: target ? () => getElement(target) : undefined }),
    [storageKey, defaultMode, target],
  );
  // One text, because a new object each time would render forever.
  const state = useSyncExternalStore(
    store.subscribe,
    () => `${store.getMode()} ${store.getTheme()}`,
    () => `${defaultMode} ${defaultMode === "dark" ? "dark" : "light"}`,
  );
  const [mode, theme] = state.split(" ") as [ColorMode, "light" | "dark"];
  return { mode, theme, setMode: store.setMode };
}

export interface ThemeSwitchProps
  extends ThemeSwitchOptions, UseThemeOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  labels?: Partial<ThemeSwitchLabels>;
  onModeChange?: (mode: ColorMode) => void;
  ref?: Ref<HTMLElement>;
}

/** Light, dark, or what the computer is set to. */
export function ThemeSwitch({
  variant = "segmented",
  size,
  showLabels = false,
  includeSystem = true,
  bordered,
  storageKey,
  defaultMode,
  target,
  labels,
  onModeChange,
  className,
  ref,
  ...rest
}: ThemeSwitchProps) {
  const { mode, theme, setMode } = useTheme({ storageKey, defaultMode, target });
  const latest = useLatest(onModeChange);
  const choose = useCallback(
    (next: ColorMode) => {
      setMode(next);
      latest.current?.(next);
    },
    [setMode, latest],
  );
  const name = useId();
  const texts = { ...THEME_SWITCH_LABELS, ...labels };
  const classes = cx(getThemeSwitchClassName({ variant, size, showLabels, bordered }), className);
  // Without "System" to choose, show what that comes down to.
  const shown = mode === "system" && !includeSystem ? theme : mode;

  if (variant === "toggle") {
    return (
      <button
        type="button"
        aria-label={`${texts.group}: ${texts[shown]}`}
        title={showLabels ? undefined : `${texts.group}: ${texts[shown]}`}
        {...rest}
        ref={ref as Ref<HTMLButtonElement>}
        className={classes}
        onClick={() => choose(getNextColorMode(shown, includeSystem))}
      >
        <PathIcon d={COLOR_MODE_ICON_PATHS[shown]} />
        {showLabels && <span className={`${THEME_SWITCH_CLASS}__label`}>{texts[shown]}</span>}
      </button>
    );
  }
  return (
    <fieldset {...rest} ref={ref as Ref<HTMLFieldSetElement>} className={classes}>
      <legend className={VISUALLY_HIDDEN_CLASS}>{texts.group}</legend>
      {getColorModes(includeSystem).map((option) => (
        <label
          key={option}
          className={`${THEME_SWITCH_CLASS}__option`}
          data-checked={option === shown ? "" : undefined}
          title={showLabels ? undefined : texts[option]}
        >
          <input
            type="radio"
            className={`${THEME_SWITCH_CLASS}__input`}
            name={name}
            value={option}
            checked={option === shown}
            onChange={() => choose(option)}
          />
          <PathIcon d={COLOR_MODE_ICON_PATHS[option]} />
          <span className={showLabels ? `${THEME_SWITCH_CLASS}__label` : VISUALLY_HIDDEN_CLASS}>
            {texts[option]}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
