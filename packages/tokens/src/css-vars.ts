/** Turns a nested token object into `--nexa-group-name: value;` lines. */
export function toCssVariables(
  groups: Record<string, Record<string, string | undefined> | undefined>,
  prefix = "nexa",
): string[] {
  const lines: string[] = [];
  for (const [group, values] of Object.entries(groups)) {
    for (const [name, value] of Object.entries(values ?? {})) {
      if (value !== undefined) lines.push(`--${prefix}-${group}-${name}: ${value};`);
    }
  }
  return lines;
}

/** Name of the CSS variable for a token, e.g. cssVar("color", "primary") → "var(--nexa-color-primary)". */
export function cssVar(group: string, name: string, prefix = "nexa"): string {
  return `var(--${prefix}-${group}-${name})`;
}
