/**
 * Makes a whole theme from one or two brand colours:
 *
 *   const theme = createTheme({ primary: "#0f766e", accent: "#c2410c" });
 *   themeToCss(theme)      the CSS, for the light and the dark theme
 *   checkContrast(theme)   what is readable, and what is not
 */
import { contrastRatio, flatten, fromOklch, parseColor, toHex, toOklch, type Oklch } from "./color.ts";
import { toCssVariables } from "./css-vars.ts";
import { darkTokens, tokens, type TokenGroup, type Tokens } from "./tokens.ts";

export type ThemeDensity = "compact" | "default" | "comfortable";

export interface ThemeOptions {
  /** Your brand colour, as hex or rgb(). */
  primary: string;
  /** A second brand colour, for `color="accent"`. Without it, accent looks like primary. */
  accent?: string;
  /** Gives the greys (text, borders, backgrounds) the tint of this colour. */
  neutral?: string;
  /** Brand colours for the dark theme. Without them, lighter ones are made from the light theme. */
  dark?: { primary?: string; accent?: string };
  /**
   * A light brand colour such as yellow is hard to see as a line on a white page. `true` makes it darker until it
   * stands out. By default your colour stays exactly as it is. Text is readable either way.
   */
  adjust?: boolean;
  /** Corners, in rem. Small and large ones follow. */
  radius?: number;
  /** Space in and around components, and the height of fields and rows. */
  density?: ThemeDensity;
  /** "tabular" gives every digit the same width, so numbers line up in columns. */
  numbers?: "normal" | "tabular";
  /** The value of CSS `font-family`. nexa-ui doesn't load the font. */
  font?: string;
}

/** Some of the tokens, by group. */
export type ThemeTokens = { [Group in TokenGroup]?: { [Name in keyof Tokens[Group]]?: string } };

export interface Theme {
  light: ThemeTokens;
  /** Only what differs from `light`. */
  dark: ThemeTokens;
  numbers: "normal" | "tabular";
}

type ColorName = keyof Tokens["color"];
type Colors = { [Name in ColorName]?: string };
type Mode = "light" | "dark";

const TEXT = 4.5;
const LINE = 3;
/** A little extra for coloured text, because buttons get a darker background when you point at them. */
const COLORED_TEXT = 6;
const DENSITY: Record<ThemeDensity, number> = { compact: 0.875, default: 1, comfortable: 1.125 };

const rem = (value: number) => `${Number(value.toFixed(4))}rem`;
const defaults: Record<Mode, Record<ColorName, string>> = {
  light: tokens.color,
  dark: { ...tokens.color, ...darkTokens.color },
};

/** Makes a colour lighter or darker in small steps until it is good enough. */
function shift(color: Oklch, step: number, goodEnough: (hex: string) => boolean): string {
  let l = color.l;
  let hex = fromOklch(color);
  while (!goodEnough(hex) && l > 0 && l < 1) {
    l += step;
    hex = fromOklch({ ...color, l });
  }
  return hex;
}

/** White or almost black, whichever is readable. Black always is where the other two are not. */
function textOn(background: string, mode: Mode): string {
  const { c, h } = toOklch(background);
  const ink = fromOklch({ l: 0.2, c: Math.min(c, 0.03), h });
  const options = mode === "light" ? ["#ffffff", ink] : [ink, "#ffffff"];
  return options.find((option) => contrastRatio(option, background) >= TEXT) ?? "#000000";
}

/** The same colour while you point at it. It moves away from its text colour, so the text stays readable. */
function hoverOf(color: string, text: string): string {
  const { l, c, h } = toOklch(color);
  const lighter = contrastRatio(text, "#000000") < contrastRatio(text, "#ffffff");
  if (!lighter) return fromOklch({ l: l - 0.06, c, h });
  return fromOklch({ l: l > 0.94 ? l - 0.06 : l + 0.06, c, h });
}

function brandShades(
  brand: string,
  mode: Mode,
  page: Record<ColorName, string>,
  own: boolean,
  adjust: boolean,
) {
  const given = toOklch(brand);
  const pages = [page.surface, page["surface-muted"], page["surface-raised"]];
  const standsOut = (ratio: number) => (hex: string) =>
    pages.every((one) => contrastRatio(hex, one) >= ratio);

  let main = toHex(parseColor(brand));
  if (mode === "dark" && !own) {
    main =
      given.l >= 0.7 && standsOut(TEXT)(main)
        ? main
        : shift({ ...given, l: Math.max(given.l, 0.7) }, 0.01, standsOut(TEXT));
  } else if (adjust) {
    main = shift(given, mode === "light" ? -0.01 : 0.01, standsOut(LINE));
  }

  const contrast = textOn(main, mode);
  const { c, h } = toOklch(main);
  if (mode === "light") {
    const subtle = fromOklch({ l: 0.95, c: Math.min(c * 0.3, 0.04), h });
    const text = shift({ l: Math.min(given.l, 0.42), c, h }, -0.01, (hex) =>
      [subtle, ...pages].every((one) => contrastRatio(hex, one) >= COLORED_TEXT),
    );
    return { main, hover: hoverOf(main, contrast), contrast, subtle, text };
  }
  const { r, g, b } = parseColor(main);
  const subtle = `rgb(${r} ${g} ${b} / 0.18)`;
  const text = shift({ l: 0.87, c: Math.min(c, 0.08), h }, 0.01, (hex) =>
    pages.every((one) => contrastRatio(hex, flatten(subtle, one)) >= COLORED_TEXT),
  );
  return { main, hover: hoverOf(main, contrast), contrast, subtle, text };
}

/** The greys, with a tint. Lightness and chroma of each step are those of the default greys. */
function greys(neutral: string, mode: Mode): Colors {
  const { c, h } = toOklch(neutral);
  const strength = Math.min(1, c / 0.046);
  const grey = (l: number, chroma: number) => fromOklch({ l, c: chroma * strength, h });
  if (mode === "light") {
    return {
      secondary: grey(0.929, 0.013),
      "secondary-hover": grey(0.869, 0.022),
      "secondary-contrast": grey(0.208, 0.042),
      "surface-muted": grey(0.968, 0.007),
      border: grey(0.869, 0.022),
      "border-hover": grey(0.704, 0.04),
      text: grey(0.208, 0.042),
      "text-muted": grey(0.52, 0.046),
    };
  }
  return {
    secondary: grey(0.372, 0.044),
    "secondary-hover": grey(0.446, 0.043),
    "secondary-contrast": grey(0.968, 0.007),
    surface: grey(0.208, 0.042),
    "surface-muted": grey(0.279, 0.041),
    "surface-raised": grey(0.279, 0.041),
    border: grey(0.446, 0.043),
    "border-hover": grey(0.554, 0.046),
    text: grey(0.968, 0.007),
    "text-muted": grey(0.75, 0.04),
  };
}

function colorsFor(mode: Mode, options: ThemeOptions): Colors {
  // Without a tint only the muted text changes: a little darker, so it is readable on a grey background too.
  const base: Colors = options.neutral
    ? greys(options.neutral, mode)
    : { "text-muted": mode === "light" ? "#5b687e" : defaults.dark["text-muted"] };
  const page = { ...defaults[mode], ...base };
  const adjust = options.adjust ?? false;
  const shadesOf = (name: "primary" | "accent", light: string) => {
    const own = mode === "dark" ? options.dark?.[name] : undefined;
    return brandShades(own ?? light, mode, page, own !== undefined, adjust);
  };

  const primary = shadesOf("primary", options.primary);
  const colors: Colors = {
    ...base,
    primary: primary.main,
    "primary-hover": primary.hover,
    "primary-contrast": primary.contrast,
    "primary-subtle": primary.subtle,
    "primary-text": primary.text,
    // Always easy to see, because people who use the keyboard have nothing else to go by.
    focus: shift(toOklch(primary.main), mode === "light" ? -0.01 : 0.01, (hex) =>
      [page.surface, page["surface-muted"], page["surface-raised"]].every(
        (one) => contrastRatio(hex, one) >= LINE,
      ),
    ),
  };
  const second = options.accent ?? (options.dark?.accent && options.primary);
  if (second) {
    const accent = shadesOf("accent", second);
    colors.accent = accent.main;
    colors["accent-hover"] = accent.hover;
    colors["accent-contrast"] = accent.contrast;
    colors["accent-subtle"] = accent.subtle;
    colors["accent-text"] = accent.text;
  }
  return colors;
}

export function createTheme(options: ThemeOptions): Theme {
  const light: ThemeTokens = { color: colorsFor("light", options) };
  if (options.radius !== undefined) {
    const { radius } = options;
    light.radius = { sm: rem(radius / 2), md: rem(radius), lg: rem(radius * 1.5) };
  }
  const density = DENSITY[options.density ?? "default"];
  if (density !== 1) {
    const steps = Object.entries(tokens.space).filter(([name]) => name !== "density");
    const scaled = steps.map(([name, value]) => [name, rem(parseFloat(value) * density)]);
    light.space = { ...Object.fromEntries(scaled), density: String(density) };
  }
  if (options.font) light.font = { family: options.font };
  return { light, dark: { color: colorsFor("dark", options) }, numbers: options.numbers ?? "normal" };
}

export interface ThemeCssOptions {
  /** Where the theme counts. ":root" is the whole page, ".checkout" one part of it. */
  selector?: string;
}

/** The theme as CSS. Load it after the styles of nexa-ui. */
export function themeToCss(theme: Theme, { selector = ":root" }: ThemeCssOptions = {}): string {
  const dark = '[data-nexa-theme="dark"]';
  const whole = selector === ":root";
  const darkSelectors = whole ? [dark] : [`${dark} ${selector}`, `${selector}${dark}`, `${selector} ${dark}`];
  const lines = (values: ThemeTokens) => {
    // Accent follows primary on the whole page. A part has to say so again, or it gets the accent of the page.
    const follows = !whole && !values.color?.accent;
    const color = follows ? { ...values.color, ...accentLikePrimary } : values.color;
    return toCssVariables({ ...values, color });
  };
  const block = (name: string, content: string[]) =>
    `${name} {\n${content.map((line) => `  ${line}`).join("\n")}\n}\n`;
  const numbers = theme.numbers === "tabular" ? ["font-variant-numeric: tabular-nums;"] : [];
  return `${block(selector, [...lines(theme.light), ...numbers])}\n${block(darkSelectors.join(",\n"), lines(theme.dark))}`;
}

const accentLikePrimary: Colors = Object.fromEntries(
  Object.entries(tokens.color).filter(([name]) => name.startsWith("accent")),
);

export interface ContrastCheck {
  theme: Mode;
  /** The colour in front, and the one behind it. */
  color: ColorName;
  on: ColorName;
  /** From 1 to 21. */
  ratio: number;
  /** What WCAG AA asks for: 4.5 for text, 3 for lines and icons. */
  needed: number;
  passes: boolean;
}

/** Measures the texts and lines of a theme against WCAG AA, in light and dark. */
export function checkContrast(theme: Theme): ContrastCheck[] {
  const pairs: [ColorName, ColorName, number][] = [
    ["text", "surface", TEXT],
    ["text-muted", "surface", TEXT],
    ["text-muted", "surface-muted", TEXT],
  ];
  for (const name of theme.light.color?.accent ? (["primary", "accent"] as const) : (["primary"] as const)) {
    pairs.push(
      [`${name}-contrast`, name, TEXT],
      [`${name}-contrast`, `${name}-hover`, TEXT],
      [`${name}-text`, `${name}-subtle`, TEXT],
      [`${name}-text`, "surface", TEXT],
      [name, "surface", LINE],
    );
  }
  pairs.push(["focus", "surface", LINE]);

  return (["light", "dark"] as const).flatMap((mode) => {
    const colors = {
      ...defaults[mode],
      ...theme.light.color,
      ...(mode === "dark" ? theme.dark.color : {}),
    } as Record<ColorName, string>;
    return pairs.map(([color, on, needed]) => {
      const behind = flatten(colors[on], colors.surface);
      const ratio = contrastRatio(flatten(colors[color], behind), behind);
      return { theme: mode, color, on, ratio, needed, passes: ratio >= needed };
    });
  });
}

export interface AccentSuggestion {
  name: "opposite" | "near opposite" | "triad" | "neighbour";
  color: string;
}

/** Second colours that go with a brand colour, from the most to the least contrasting. */
export function suggestAccents(primary: string): AccentSuggestion[] {
  const { l, c, h } = toOklch(primary);
  const turn = (degrees: number) =>
    fromOklch({
      l: Math.min(0.6, Math.max(0.48, l)),
      c: Math.min(0.2, Math.max(0.13, c)),
      h: (h + degrees) % 360,
    });
  return [
    { name: "opposite", color: turn(180) },
    { name: "near opposite", color: turn(150) },
    { name: "triad", color: turn(240) },
    { name: "neighbour", color: turn(40) },
  ];
}
