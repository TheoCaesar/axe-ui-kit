import type { CSSProperties } from "react";

/** React wants `minWidth`, the core says "min-width". */
export function toCssStyle(style: Record<string, string>): CSSProperties {
  return Object.fromEntries(
    Object.entries(style).map(([name, value]) => [
      name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()),
      value,
    ]),
  );
}
