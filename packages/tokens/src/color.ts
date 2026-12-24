/**
 * The colour maths behind createTheme().
 *
 * Shades are made in OKLCH: lightness (0 to 1), chroma (how colourful) and hue
 * (0 to 360). Unlike in HSL, two colours with the same lightness also look
 * equally light, so one recipe works for yellow as well as for blue.
 */

export interface Rgb {
  /** 0 to 255. */
  r: number;
  g: number;
  b: number;
  /** 0 (see-through) to 1. */
  a: number;
}

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Reads "#0f766e", "#07e", "rgb(15 118 110)" and "rgb(15 118 110 / 0.5)". Throws on anything else. */
export function parseColor(text: string): Rgb {
  const value = text.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value)?.[1];
  if (hex) {
    const full = hex.length < 6 ? [...hex].map((digit) => digit + digit).join("") : hex;
    const part = (at: number) => parseInt(full.slice(at, at + 2), 16);
    return { r: part(0), g: part(2), b: part(4), a: full.length === 8 ? part(6) / 255 : 1 };
  }
  const number = String.raw`(\d*\.?\d+)`;
  const rgb = new RegExp(
    String.raw`^rgba?\(\s*${number}[\s,]+${number}[\s,]+${number}(?:\s*[,/]\s*${number}(%?))?\s*\)$`,
  ).exec(value);
  if (rgb) {
    const [, r, g, b, a = "1", percent] = rgb;
    return {
      r: clamp(Number(r), 0, 255),
      g: clamp(Number(g), 0, 255),
      b: clamp(Number(b), 0, 255),
      a: clamp(Number(a) / (percent ? 100 : 1), 0, 1),
    };
  }
  throw new Error(
    `"${text}" is not a colour nexa-ui can read. Use a hex colour such as "#0f766e", or rgb().`,
  );
}

export function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`;
}

const toLinear = (part: number) => {
  const value = part / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (value: number) =>
  255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

/** The numbers are from https://bottosson.github.io/posts/oklab/. */
export function toOklch(color: string): Oklch {
  const rgb = parseColor(color);
  const [r, g, b] = [toLinear(rgb.r), toLinear(rgb.g), toLinear(rgb.b)];
  const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short;
  const greenRed = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
  const blueYellow = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
  const c = Math.hypot(greenRed, blueYellow);
  // Grey has no hue. Rounding would otherwise give it a random one.
  if (c < 0.0005) return { l, c: 0, h: 0 };
  return { l, c, h: ((Math.atan2(blueYellow, greenRed) * 180) / Math.PI + 360) % 360 };
}

function toLinearRgb({ l, c, h }: Oklch): [number, number, number] {
  const angle = (h * Math.PI) / 180;
  const greenRed = c * Math.cos(angle);
  const blueYellow = c * Math.sin(angle);
  const long = (l + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3;
  const medium = (l - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3;
  const short = (l - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3;
  return [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  ];
}

/** To hex. A colour that screens can't show becomes less colourful, so its hue and lightness stay. */
export function fromOklch({ l, c, h }: Oklch): string {
  const light = clamp(l, 0, 1);
  const fits = (chroma: number) =>
    toLinearRgb({ l: light, c: chroma, h }).every((part) => part >= -0.0005 && part <= 1.0005);
  let chroma = c;
  if (!fits(c)) {
    let low = 0;
    let high = c;
    for (let step = 0; step < 16; step++) {
      const middle = (low + high) / 2;
      if (fits(middle)) low = middle;
      else high = middle;
    }
    chroma = low;
  }
  const [r, g, b] = toLinearRgb({ l: light, c: chroma, h }).map((part) => fromLinear(clamp(part, 0, 1)));
  return toHex({ r: r ?? 0, g: g ?? 0, b: b ?? 0, a: 1 });
}

/** The colour you see when a see-through one lies on another. */
export function flatten(color: string, behind: string): string {
  const top = parseColor(color);
  const under = parseColor(behind);
  const mix = (a: number, b: number) => a * top.a + b * (1 - top.a);
  return toHex({ r: mix(top.r, under.r), g: mix(top.g, under.g), b: mix(top.b, under.b), a: 1 });
}

/** Making a theme compares the same few colours hundreds of times. */
const known = new Map<string, number>();
function luminance(color: string): number {
  let value = known.get(color);
  if (value === undefined) {
    const { r, g, b } = parseColor(color);
    value = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    if (known.size > 500) known.clear();
    known.set(color, value);
  }
  return value;
}

/**
 * How well two solid colours stand out from each other, from 1 (not at all) to
 * 21 (black on white), as WCAG measures it. Text needs 4.5, lines and icons 3.
 */
export function contrastRatio(one: string, other: string): number {
  const [a, b] = [luminance(one), luminance(other)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
