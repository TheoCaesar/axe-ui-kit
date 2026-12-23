/**
 * Colours as numbers, and as the texts CSS uses.
 *
 * Inside the picker a colour is HSV: hue (which colour), saturation (how much
 * of it) and value (how light). That is what the square and the bar show.
 */

export interface HSVA {
  /** 0 to 360. */
  h: number;
  /** 0 to 100. */
  s: number;
  v: number;
  /** 0 (see-through) to 1. */
  a: number;
}

export interface RGBA {
  /** 0 to 255. */
  r: number;
  g: number;
  b: number;
  a: number;
}

export const COLOR_FORMATS = ["hex", "rgb", "hsl"] as const;
export type ColorFormat = (typeof COLOR_FORMATS)[number];

const clamp = (value: number, max: number, min = 0) => Math.min(max, Math.max(min, value));
const roundTo = (value: number, decimals: number) => Number(value.toFixed(decimals));

export function hsvToRgb({ h, s, v, a }: HSVA): RGBA {
  const light = v / 100;
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((light - light * (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return { r: part(5), g: part(3), b: part(1), a };
}

export function rgbToHsv({ r, g, b, a }: RGBA): HSVA {
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  let h = 0;
  if (range > 0) {
    if (max === r) h = ((g - b) / range) % 6;
    else if (max === g) h = (b - r) / range + 2;
    else h = (r - g) / range + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : (range / max) * 100, v: (max / 255) * 100, a };
}

function hslToRgb(h: number, s: number, l: number, a: number): RGBA {
  const v = l + s * Math.min(l, 1 - l);
  return hsvToRgb({ h, s: v === 0 ? 0 : 200 * (1 - l / v), v: v * 100, a });
}

function rgbToHsl({ r, g, b, a }: RGBA) {
  const { h, s, v } = rgbToHsv({ r, g, b, a });
  const light = (v / 100) * (1 - s / 200);
  const sat = light === 0 || light === 1 ? 0 : (v / 100 - light) / Math.min(light, 1 - light);
  return { h, s: sat * 100, l: light * 100, a };
}

/** "50%" of 255, or a plain number. */
function readPart(text: string, whole: number): number {
  return text.endsWith("%") ? (parseFloat(text) / 100) * whole : parseFloat(text);
}

/**
 * Reads "#4f46e5", "4f46e5", "#abc", "rgb(79 70 229 / 50%)" and
 * "hsl(243, 75%, 59%)". Null for anything else.
 */
export function parseColor(text: string | null | undefined): HSVA | null {
  const plain = (text ?? "").trim().toLowerCase();
  const hex = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(plain)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((char) => char + char).join("") : hex;
    const [r, g, b, a = 255] = full.match(/../g)!.map((pair) => parseInt(pair, 16)) as [
      number,
      number,
      number,
      number?,
    ];
    return rgbToHsv({ r, g, b, a: roundTo(a / 255, 3) });
  }
  const match = /^(rgb|hsl)a?\(([^)]*)\)$/.exec(plain);
  if (!match) return null;
  const parts = match[2]!.split(/[\s,/]+/).filter(Boolean);
  if (
    parts.length < 3 ||
    parts.length > 4 ||
    parts.some((part) => !/^[+-]?(\d+\.?\d*|\.\d+)(%|deg)?$/.test(part))
  )
    return null;
  const a = parts[3] === undefined ? 1 : clamp(readPart(parts[3], 1), 1);
  if (match[1] === "rgb") {
    const [r, g, b] = parts.map((part) => clamp(readPart(part, 255), 255)) as [number, number, number];
    return rgbToHsv({ r, g, b, a });
  }
  const h = ((parseFloat(parts[0]!) % 360) + 360) % 360;
  const [s, l] = [clamp(parseFloat(parts[1]!), 100) / 100, clamp(parseFloat(parts[2]!), 100) / 100];
  // Keep the hue: a grey has none of its own.
  return { ...rgbToHsv(hslToRgb(h, s, l, a)), h };
}

/** Writes a colour the way CSS reads it. Leaves the alpha out when the colour is solid. */
export function formatColor(color: HSVA, format: ColorFormat = "hex"): string {
  const rgb = hsvToRgb(color);
  const alpha = roundTo(clamp(color.a, 1), 2);
  if (format === "rgb") {
    const parts = `${rgb.r} ${rgb.g} ${rgb.b}`;
    return alpha < 1 ? `rgb(${parts} / ${alpha})` : `rgb(${parts})`;
  }
  if (format === "hsl") {
    const { h, s, l } = rgbToHsl(rgb);
    const parts = `${Math.round(h) % 360} ${Math.round(s)}% ${Math.round(l)}%`;
    return alpha < 1 ? `hsl(${parts} / ${alpha})` : `hsl(${parts})`;
  }
  const opacity = Math.round(clamp(color.a, 1) * 255);
  const hex = [rgb.r, rgb.g, rgb.b, ...(opacity < 255 ? [opacity] : [])];
  return `#${hex.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

/** Are these two texts the same colour? "#FFF" and "rgb(255 255 255)" are. */
export function isSameColor(a: string | null | undefined, b: string | null | undefined): boolean {
  const [first, second] = [parseColor(a), parseColor(b)];
  if (!first || !second) return first === second;
  return formatColor(first) === formatColor(second);
}
