import { normalizeSearch } from "../combobox/combobox";
import { cx } from "../utils/cx";

/**
 * Layout and text helpers. Small, without behaviour: they put the spacing, the
 * font sizes and the colours of the theme on your own elements.
 *
 *   Stack, Row     things below or next to each other, with the same space between them
 *   Grid           columns; a number, or as many as fit
 *   Container      keeps a page from getting too wide
 *   AspectRatio    a box that keeps its shape
 *   Heading, Text  the text styles of the kit
 *   Highlight      marks the words that were searched for
 */

/** Steps of the theme: --nexa-space-1 to --nexa-space-6, and larger ones made from them. */
export const LAYOUT_GAPS = ["none", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
export const LAYOUT_ALIGNS = ["start", "center", "end", "stretch", "baseline"] as const;
export const LAYOUT_JUSTIFIES = ["start", "center", "end", "between", "around", "evenly"] as const;
export const LAYOUT_DIRECTIONS = ["column", "row", "column-reverse", "row-reverse"] as const;
export const LAYOUT_BREAKPOINTS = ["sm", "md", "lg"] as const;
export const CONTAINER_SIZES = ["sm", "md", "lg", "xl", "full"] as const;
export type LayoutGap = (typeof LAYOUT_GAPS)[number];
export type LayoutAlign = (typeof LAYOUT_ALIGNS)[number];
export type LayoutJustify = (typeof LAYOUT_JUSTIFIES)[number];
export type LayoutDirection = (typeof LAYOUT_DIRECTIONS)[number];
export type LayoutBreakpoint = (typeof LAYOUT_BREAKPOINTS)[number];
export type ContainerSize = (typeof CONTAINER_SIZES)[number];

export interface StackOptions {
  direction?: LayoutDirection;
  gap?: LayoutGap;
  align?: LayoutAlign;
  justify?: LayoutJustify;
  /** On a next line when there is no room. */
  wrap?: boolean;
  /** Every child gets the same part of the room. */
  grow?: boolean;
  /** A thin line between the children. */
  divided?: boolean;
  /** Below each other on windows that are narrower than this. */
  stackBelow?: LayoutBreakpoint;
}
export function getStackClassName(options: StackOptions = {}): string {
  const { direction = "column", gap = "md", align, justify, wrap, grow, divided, stackBelow } = options;
  return cx(
    "nexa-stack",
    `nexa-stack--${direction}`,
    `nexa-gap--${gap}`,
    align && `nexa-align--${align}`,
    justify && `nexa-justify--${justify}`,
    wrap && "nexa-stack--wrap",
    grow && "nexa-stack--grow",
    divided && "nexa-stack--divided",
    stackBelow && `nexa-stack--below-${stackBelow}`,
  );
}

export interface GridOptions {
  /** A fixed number of columns. Without it: as many as fit. */
  columns?: number;
  /** Smallest width of a column, such as "16rem". With `columns` there are never more than that many. */
  minWidth?: string;
  gap?: LayoutGap;
  align?: LayoutAlign;
}
export const getGridClassName = ({ gap = "md", align }: GridOptions = {}): string =>
  cx("nexa-grid", `nexa-gap--${gap}`, align && `nexa-align--${align}`);
export function getGridColumns({ columns, minWidth }: GridOptions = {}): string {
  if (columns && !minWidth) return `repeat(${columns}, minmax(0, 1fr))`;
  const min = minWidth ?? "15rem";
  // With a largest number: a column is never smaller than its share of the row.
  const smallest = columns ? `max(${min}, (100% - var(--_gap) * ${columns - 1}) / ${columns})` : min;
  return `repeat(auto-fill, minmax(min(100%, ${smallest}), 1fr))`;
}

export interface ContainerOptions {
  size?: ContainerSize;
  /** Space at the sides. */
  padded?: boolean;
}
export const getContainerClassName = ({ size = "lg", padded = true }: ContainerOptions = {}): string =>
  cx("nexa-container", `nexa-container--${size}`, padded && "nexa-container--padded");

/** 16 / 9, "16/9" or 1.78 as CSS. */
export function toAspectRatio(ratio: number | string | undefined): string {
  if (typeof ratio === "number") return ratio > 0 ? String(ratio) : "1";
  return /^\s*\d+(\.\d+)?(\s*[/:]\s*\d+(\.\d+)?)?\s*$/.test(ratio ?? "")
    ? ratio!.replace(":", "/").trim()
    : "16/9";
}

// ---------- Text ----------

export const TEXT_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export const HEADING_SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
export const TEXT_COLORS = [
  "default",
  "muted",
  "primary",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
  "inherit",
] as const;
export const TEXT_WEIGHTS = ["normal", "medium", "semibold", "bold"] as const;
export const TEXT_ALIGNS = ["start", "center", "end", "justify"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
export type HeadingSize = (typeof HEADING_SIZES)[number];
export type TextColor = (typeof TEXT_COLORS)[number];
export type TextWeight = (typeof TEXT_WEIGHTS)[number];
export type TextAlign = (typeof TEXT_ALIGNS)[number];

interface SharedTextOptions {
  color?: TextColor;
  align?: TextAlign;
  weight?: TextWeight;
  /** Cuts the text off after this many lines, with "…". */
  lines?: number;
  /** Lines of about the same length. Nice for short texts in the middle. */
  balance?: boolean;
}
export interface TextOptions extends SharedTextOptions {
  size?: TextSize;
  /** Numbers of the same width, so they line up. */
  tabular?: boolean;
  italic?: boolean;
  /** The font for code. */
  mono?: boolean;
}
export interface HeadingOptions extends SharedTextOptions {
  /** How big it looks. Default: what belongs to the level. */
  size?: HeadingSize;
}

const shared = ({ color, align, weight, lines, balance }: SharedTextOptions) =>
  cx(
    color && `nexa-text--${color}`,
    align && `nexa-text--align-${align}`,
    weight && `nexa-text--${weight}`,
    lines === 1 && "nexa-text--truncate",
    lines !== undefined && lines > 1 && "nexa-text--clamp",
    balance && "nexa-text--balance",
  );
export function getTextClassName(options: TextOptions = {}): string {
  return cx(
    "nexa-text",
    options.size && `nexa-text--${options.size}`,
    shared(options),
    options.tabular && "nexa-text--tabular",
    options.italic && "nexa-text--italic",
    options.mono && "nexa-text--mono",
  );
}
const LEVEL_SIZES: readonly HeadingSize[] = ["2xl", "xl", "lg", "md", "sm", "xs"];
export const getHeadingClassName = (options: HeadingOptions = {}, level = 2): string =>
  cx("nexa-heading", `nexa-heading--${options.size ?? LEVEL_SIZES[level - 1] ?? "md"}`, shared(options));

/** Splits a text at the words that were searched for. Capitals and accents don't matter. */
export function getHighlightParts(
  text: string,
  query: string | readonly string[] | undefined,
): Array<{ text: string; match: boolean }> {
  const words = (typeof query === "string" ? [query] : (query ?? []))
    .map((word) => normalizeSearch(word.trim()))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (!words.length) return [{ text, match: false }];
  // One character of the text can be more or less than one after taking accents off.
  const chars = [...text];
  const plain = chars.map(normalizeSearch);
  const parts: Array<{ text: string; match: boolean }> = [];
  const add = (piece: string, match: boolean) => {
    const last = parts[parts.length - 1];
    if (last && last.match === match) last.text += piece;
    else parts.push({ text: piece, match });
  };
  for (let i = 0; i < chars.length;) {
    let length = 0;
    for (const word of words) {
      let found = "";
      let end = i;
      while (end < chars.length && found.length < word.length) found += plain[end++]!;
      if (found === word && plain[i]) {
        length = end - i;
        break;
      }
    }
    add(chars.slice(i, i + (length || 1)).join(""), length > 0);
    i += length || 1;
  }
  return parts;
}
