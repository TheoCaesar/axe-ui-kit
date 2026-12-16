/**
 * The single source of truth for design values.
 *
 * Every token becomes a CSS custom property named `--axe-<group>-<name>`
 * (see scripts/build-css.ts), so components in any framework style
 * themselves with `var(--axe-color-primary)` and friends.
 */
export const tokens = {
  color: {
    primary: "#4f46e5",
    "primary-hover": "#4338ca",
    "primary-contrast": "#ffffff",
    secondary: "#e2e8f0",
    "secondary-hover": "#cbd5e1",
    "secondary-contrast": "#0f172a",
    danger: "#dc2626",
    "danger-hover": "#b91c1c",
    "danger-contrast": "#ffffff",
    surface: "#ffffff",
    text: "#0f172a",
    "text-muted": "#64748b",
    focus: "#6366f1",
  },
  space: { "1": "0.25rem", "2": "0.5rem", "3": "0.75rem", "4": "1rem", "5": "1.25rem", "6": "1.5rem" },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", full: "9999px" },
  font: {
    family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    "size-sm": "0.875rem",
    "size-md": "1rem",
    "size-lg": "1.125rem",
    "weight-medium": "500",
    "weight-semibold": "600",
  },
  motion: { "duration-fast": "120ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
} as const;

/** Overrides applied under `[data-axe-theme="dark"]`. */
export const darkTokens = {
  color: {
    primary: "#818cf8",
    "primary-hover": "#a5b4fc",
    "primary-contrast": "#0f172a",
    secondary: "#334155",
    "secondary-hover": "#475569",
    "secondary-contrast": "#f1f5f9",
    surface: "#0f172a",
    text: "#f1f5f9",
    "text-muted": "#94a3b8",
  },
} as const;

export type Tokens = typeof tokens;
export type TokenGroup = keyof Tokens;
