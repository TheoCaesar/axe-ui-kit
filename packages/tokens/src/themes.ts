import type { ThemeOptions } from "./theme.ts";

/**
 * Ready-made themes. Each one is also a CSS file: `@nexa-ui/tokens/themes/finance.css`.
 * To start from one: `createTheme({ ...themePresets.finance, primary: "#7c2d12" })`.
 */
export const themePresets = {
  /** Calm, close together, and numbers that line up. For banking and other apps full of figures. */
  finance: {
    primary: "#1e4e8c",
    accent: "#0f766e",
    neutral: "#64748b",
    radius: 0.375,
    density: "compact",
    numbers: "tabular",
  },
  /** Blue with a warm orange. */
  ocean: { primary: "#0369a1", accent: "#c2410c", radius: 0.75 },
  /** Green with amber, on slightly green greys. */
  forest: { primary: "#166534", accent: "#b45309", neutral: "#66736a", radius: 0.5 },
  /** Rose with violet, on warm greys, and very round. */
  sunset: { primary: "#be123c", accent: "#7c3aed", neutral: "#78716c", radius: 1 },
  /** Almost black, with blue for what matters. */
  graphite: { primary: "#27272a", accent: "#2563eb", neutral: "#71717a", radius: 0.25 },
} as const satisfies Record<string, ThemeOptions>;

export type ThemePreset = keyof typeof themePresets;
