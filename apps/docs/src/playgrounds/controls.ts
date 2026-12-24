/** The controls below a playground. Each one belongs to one prop (React) or input (Angular). */
interface Shared {
  /** Name of the input in Angular, when it differs. `null`: not an attribute in either, but text or content. */
  ng?: string | null;
}
export type Control =
  | (Shared & { type: "select"; options: readonly string[]; value: string | undefined })
  | (Shared & { type: "boolean"; value: boolean })
  | (Shared & { type: "text"; value: string })
  | (Shared & { type: "color"; value: undefined })
  | (Shared & { type: "colors"; names: readonly string[]; value: readonly ColorValue[] })
  | (Shared & { type: "number"; min: number; max: number; step: number; value: number });

/** A colour of the theme, by place or by name, or one of your own. */
type ColorValue = string | number;
export type Values = Record<string, string | number | boolean | readonly ColorValue[] | undefined>;

/** One of a list. Leave `value` out for a prop that may stay empty. */
export const oneOf = (options: readonly string[], value?: string, ng?: string | null): Control => ({
  type: "select",
  options,
  value,
  ng,
});
export const bool = (value = false, ng?: string | null): Control => ({ type: "boolean", value, ng });
export const text = (value: string, ng?: string | null): Control => ({ type: "text", value, ng });
export const number = (value: number, min: number, max: number, step = 1): Control => ({
  type: "number",
  value,
  min,
  max,
  step,
});

/** Any colour. Empty means the one from the theme. */
export const color = (): Control => ({ type: "color", value: undefined });
/** A colour for each name. They start with those of the theme: 1, 2, 3, or the ones you give. */
export const colors = (names: readonly string[], value?: readonly ColorValue[]): Control => ({
  type: "colors",
  names,
  value: value ?? names.map((_, i) => i + 1),
});

/** The attributes that differ from the default, as code. */
export function toAttributes(
  controls: Record<string, Control>,
  values: Values,
  framework: "react" | "angular",
  always: readonly string[] = [],
): string {
  let code = "";
  for (const [name, control] of Object.entries(controls)) {
    const value = values[name];
    if (control.ng === null || value === undefined) continue;
    if (value === control.value && !always.includes(name)) continue;
    const attribute = framework === "angular" ? (control.ng ?? name) : name;
    if (typeof value === "object") {
      const list = JSON.stringify(value).replaceAll(",", ", ");
      code +=
        framework === "angular"
          ? ` [${attribute}]="${list.replaceAll('"', "'")}"`
          : ` ${attribute}={${list}}`;
    } else if (typeof value === "string") code += ` ${attribute}="${value.replaceAll('"', "&quot;")}"`;
    else if (value === true) code += ` ${attribute}`;
    else code += framework === "angular" ? ` [${attribute}]="${value}"` : ` ${attribute}={${value}}`;
  }
  return code;
}
