import { cx } from "./cx";

/** The box around larger parts of an app: a page header, a toolbar, a list of notifications. */
export const SURFACE_VARIANTS = ["filled", "elevated", "plain"] as const;
export type SurfaceVariant = (typeof SURFACE_VARIANTS)[number];

export interface SurfaceOptions {
  /** "filled": a soft colour. "elevated": white with a shadow. "plain": only the content. */
  variant?: SurfaceVariant;
  /** A thin line around it. */
  bordered?: boolean;
}

export const SURFACE_CLASS = "nexa-surface";

/** The box, plus the class of the component itself. */
export function getSurfaceClassName(
  name: string,
  { variant = "filled", bordered = false }: SurfaceOptions = {},
): string {
  return cx(name, SURFACE_CLASS, `${SURFACE_CLASS}--${variant}`, bordered && `${SURFACE_CLASS}--bordered`);
}

/** For `grid-template-columns`: this many columns, or fewer where they would be narrower than 7rem. */
export function getColumnsTemplate(columns: number | undefined): string | undefined {
  if (!columns) return undefined;
  const gap = "var(--nexa-space-3)";
  const share = `(100% - ${gap} * ${columns - 1}) / ${columns}`;
  return `repeat(auto-fill, minmax(max(min(100%, 7rem), ${share}), 1fr))`;
}
