import type { Preview } from "@analogjs/storybook-angular";
import { createTheme, themePresets, themeToCss, type ThemePreset } from "@nexa-ui/tokens";

/** Two buttons in the toolbar: light or dark, and a ready-made theme. They work for every story. */
export const globalTypes: Preview["globalTypes"] = {
  mode: {
    description: "Light or dark",
    toolbar: {
      icon: "mirror",
      items: [
        { value: "light", title: "Light" },
        { value: "dark", title: "Dark" },
      ],
      dynamicTitle: true,
    },
  },
  brand: {
    description: "Theme",
    toolbar: {
      icon: "paintbrush",
      items: [
        { value: "default", title: "Default theme" },
        ...Object.keys(themePresets).map((name) => ({
          value: name,
          title: name.charAt(0).toUpperCase() + name.slice(1),
        })),
      ],
      dynamicTitle: true,
    },
  },
};

export const initialGlobals = { mode: "light", brand: "default" };

/** On <html>, as in an app, so menus and dialogs follow too. */
export function applyTheme({ mode, brand }: Record<string, unknown>): void {
  const root = document.documentElement;
  if (mode === "dark") root.dataset.nexaTheme = "dark";
  else delete root.dataset.nexaTheme;

  let style = document.querySelector<HTMLStyleElement>("style[data-brand]");
  if (!style) {
    style = document.createElement("style");
    style.dataset.brand = "";
    document.head.append(style);
  }
  const options = brand === "default" ? undefined : themePresets[brand as ThemePreset];
  const page = "body { background: var(--nexa-color-page); color: var(--nexa-color-text); }";
  style.textContent =
    (options ? themeToCss(createTheme(options)) : "") + (mode === "dark" || options ? page : "");
}
