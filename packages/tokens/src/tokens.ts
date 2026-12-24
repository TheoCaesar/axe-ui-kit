/**
 * The single source of truth for design values.
 *
 * Every token becomes a CSS custom property named `--nexa-<group>-<name>`
 * (see scripts/build-css.ts), so components in any framework style
 * themselves with `var(--nexa-color-primary)` and friends.
 */
export const tokens = {
  color: {
    primary: "#4f46e5",
    "primary-hover": "#4338ca",
    "primary-contrast": "#ffffff",
    /**
     * A second brand colour. It follows primary until a theme sets it. The dark
     * theme repeats it, or a dark part of a page would get the light one.
     */
    accent: "var(--nexa-color-primary)",
    "accent-hover": "var(--nexa-color-primary-hover)",
    "accent-contrast": "var(--nexa-color-primary-contrast)",
    "accent-subtle": "var(--nexa-color-primary-subtle)",
    "accent-text": "var(--nexa-color-primary-text)",
    secondary: "#e2e8f0",
    "secondary-hover": "#cbd5e1",
    "secondary-contrast": "#0f172a",
    danger: "#dc2626",
    "danger-hover": "#b91c1c",
    "danger-contrast": "#ffffff",
    success: "#16a34a",
    "success-contrast": "#ffffff",
    warning: "#f59e0b",
    "warning-contrast": "#1c1917",
    info: "#0284c7",
    "info-contrast": "#ffffff",
    /*
     * Status colours in a soft form: "-subtle" is a light background and
     * "-text" the readable text colour on it (subtle badges, alerts, avatars).
     */
    "primary-subtle": "#e0e7ff",
    "primary-text": "#3730a3",
    "success-subtle": "#dcfce7",
    "success-text": "#166534",
    "warning-subtle": "#fef3c7",
    "warning-text": "#92400e",
    "danger-subtle": "#fee2e2",
    "danger-text": "#991b1b",
    "info-subtle": "#e0f2fe",
    "info-text": "#075985",
    /** Behind everything: the background of your page. The same as surface, until a theme sets it. */
    page: "var(--nexa-color-surface)",
    surface: "#ffffff",
    /** Background of "filled" fields and subtle areas. */
    "surface-muted": "#f1f5f9",
    /** Behind a Calendar, Accordion, plain Card or plain Kanban column that is not in a card. Without a theme, the page shows. */
    panel: "transparent",
    /** Background of floating things such as dialogs. */
    "surface-raised": "#ffffff",
    border: "#cbd5e1",
    "border-hover": "#94a3b8",
    /** Edges of what you fill in or switch on: fields, checkboxes, switches. The same as border, until a theme sets it. */
    "border-control": "var(--nexa-color-border)",
    "border-control-hover": "var(--nexa-color-border-hover)",
    /** The edge of "filled" fields. */
    "border-filled": "transparent",
    /** The dimmed layer behind a modal dialog. */
    overlay: "rgb(15 23 42 / 0.55)",
    text: "#0f172a",
    "text-muted": "#64748b",
    focus: "#6366f1",
    /**
     * Series in charts, in this order. Neighbours can be told apart by people who are colour blind too, also when
     * the list starts at another one, as it does in a theme. Each one is at least 3 to 1 on a page or card.
     */
    "chart-1": "#6c68ea",
    "chart-2": "#cb3e89",
    "chart-3": "#2c9600",
    "chart-4": "#865900",
    "chart-5": "#177aea",
    "chart-6": "#009279",
    "chart-7": "#de5300",
    "chart-8": "#ac0605",
    /** Below and above the middle, in a Heatmap. */
    "chart-negative": "#de5300",
    "chart-positive": "#177aea",
  },
  space: {
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "5": "1.25rem",
    "6": "1.5rem",
    /** Fields, rows and bars multiply their height by this. */
    density: "1",
    /** Around a Calendar when it has a panel. */
    panel: "0rem",
  },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", full: "9999px" },
  font: {
    family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    "size-xs": "0.75rem",
    "size-sm": "0.875rem",
    "size-md": "1rem",
    "size-lg": "1.125rem",
    "weight-medium": "500",
    "weight-semibold": "600",
  },
  motion: { "duration-fast": "120ms", "duration-normal": "200ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  /**
   * A colour you pick for a chart yourself stays between these (lightness in oklch, 0 to 1). So a yellow is still easy
   * to see on a light page, and a dark blue on a dark one.
   */
  chart: {
    "lightness-min": "0",
    "lightness-max": "0.6",
  },
  shadow: {
    sm: "0 1px 2px rgb(15 23 42 / 0.08)",
    /** Floating panels: popovers, menus, toasts. */
    md: "0 8px 24px -6px rgb(15 23 42 / 0.22), 0 2px 6px rgb(15 23 42 / 0.08)",
    lg: "0 20px 40px -12px rgb(15 23 42 / 0.35)",
  },
  /**
   * Stacking order. Dialogs, drawers, popovers and menus share "overlay": they
   * are all children of <body>, so the one opened last is on top.
   */
  z: { overlay: "1000", toast: "1100", tooltip: "1200" },
} as const;

/** Overrides applied under `[data-nexa-theme="dark"]`. */
export const darkTokens = {
  color: {
    primary: "#818cf8",
    "primary-hover": "#a5b4fc",
    "primary-contrast": "#0f172a",
    accent: "var(--nexa-color-primary)",
    "accent-hover": "var(--nexa-color-primary-hover)",
    "accent-contrast": "var(--nexa-color-primary-contrast)",
    "accent-subtle": "var(--nexa-color-primary-subtle)",
    "accent-text": "var(--nexa-color-primary-text)",
    secondary: "#334155",
    "secondary-hover": "#475569",
    "secondary-contrast": "#f1f5f9",
    danger: "#f87171",
    "danger-hover": "#fca5a5",
    "danger-contrast": "#0f172a",
    success: "#4ade80",
    "success-contrast": "#052e16",
    warning: "#fbbf24",
    "warning-contrast": "#1c1917",
    info: "#38bdf8",
    "info-contrast": "#082f49",
    "primary-subtle": "rgb(129 140 248 / 0.18)",
    "primary-text": "#c7d2fe",
    "success-subtle": "rgb(74 222 128 / 0.15)",
    "success-text": "#86efac",
    "warning-subtle": "rgb(251 191 36 / 0.15)",
    "warning-text": "#fcd34d",
    "danger-subtle": "rgb(248 113 113 / 0.15)",
    "danger-text": "#fca5a5",
    "info-subtle": "rgb(56 189 248 / 0.15)",
    "info-text": "#7dd3fc",
    page: "var(--nexa-color-surface)",
    surface: "#0f172a",
    "surface-muted": "#1e293b",
    "surface-raised": "#1e293b",
    border: "#475569",
    "border-hover": "#64748b",
    "border-control": "var(--nexa-color-border)",
    "border-control-hover": "var(--nexa-color-border-hover)",
    overlay: "rgb(2 6 23 / 0.7)",
    text: "#f1f5f9",
    "text-muted": "#94a3b8",
    "chart-1": "#a37aff",
    "chart-2": "#e65fb3",
    "chart-3": "#3abf51",
    "chart-4": "#b37900",
    "chart-5": "#299cff",
    "chart-6": "#00b0a2",
    "chart-7": "#ff8504",
    "chart-8": "#d74033",
    "chart-negative": "#ff8504",
    "chart-positive": "#299cff",
  },
  chart: {
    "lightness-min": "0.61",
    "lightness-max": "1",
  },
  shadow: {
    md: "0 8px 24px -6px rgb(0 0 0 / 0.55), 0 2px 6px rgb(0 0 0 / 0.3)",
    lg: "0 20px 40px -12px rgb(0 0 0 / 0.6)",
  },
} as const;

export type Tokens = typeof tokens;
export type TokenGroup = keyof Tokens;
