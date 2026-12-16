/** Turns a nested token object into `--axe-group-name: value;` lines. */
export function toCssVariables(groups: Record<string, Record<string, string>>, prefix = "axe"): string[] {
  const lines: string[] = [];
  for (const [group, values] of Object.entries(groups)) {
    for (const [name, value] of Object.entries(values)) {
      lines.push(`--${prefix}-${group}-${name}: ${value};`);
    }
  }
  return lines;
}

/** Name of the CSS variable for a token, e.g. cssVar("color", "primary") → "var(--axe-color-primary)". */
export function cssVar(group: string, name: string, prefix = "axe"): string {
  return `var(--${prefix}-${group}-${name})`;
}
