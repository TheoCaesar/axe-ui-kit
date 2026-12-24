import type { ThemeOptions } from "./theme.ts";

/**
 * Ready-made themes. Each one is also a CSS file: `@nexa-ui/tokens/themes/finance.css`.
 * To start from one: `createTheme({ ...themePresets.finance, primary: "#7c2d12" })`.
 *
 * The fonts are ones that computers already have, so nothing has to be loaded.
 */
export const themePresets = {
  /** White cards on a cool grey page, close together, and numbers that line up. For apps full of figures. */
  finance: {
    primary: "#1e4e8c",
    accent: "#0f766e",
    neutral: "#5c7191",
    page: "#ccd7e5",
    pageOpacity: 0.45,
    radius: 0.25,
    shadows: "crisp",
    density: "compact",
    numbers: "tabular",
  },
  /** Fresh and light: a pale blue page and soft blue shadows, with orange as the contrast. */
  ocean: {
    primary: "#0369a1",
    accent: "#c2410c",
    neutral: "#4f7fa8",
    page: "#bfe1f6",
    pageOpacity: 0.45,
    radius: 0.75,
    shadows: "soft",
  },
  /** Like paper: a cream page, earthy borders and titles with serifs. */
  forest: {
    primary: "#166534",
    accent: "#b45309",
    neutral: "#7d6b52",
    page: "#eadab4",
    pageOpacity: 0.45,
    radius: 0.375,
    shadows: "crisp",
    headingFont: "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif",
  },
  /** Friendly: a blush page, round buttons and large soft shadows. */
  sunset: {
    primary: "#be123c",
    accent: "#7c3aed",
    neutral: "#8f626b",
    page: "#ffcdc2",
    pageOpacity: 0.45,
    radius: 1,
    buttons: "pill",
    shadows: "soft",
  },
  /** Black and white, square, with strong lines and no shadows. Blue for what matters. */
  graphite: {
    primary: "#171717",
    accent: "#2563eb",
    neutral: "#737373",
    page: "#e5e5e5",
    pageOpacity: 0.45,
    dark: { primary: "#fafafa", page: "#000000" },
    radius: 0,
    borders: "strong",
    shadows: "outline",
    font: "'Helvetica Neue', Helvetica, 'Arial Nova', Arial, sans-serif",
  },
} as const satisfies Record<string, ThemeOptions>;

export type ThemePreset = keyof typeof themePresets;
