import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Stat: a number that matters, and how it changed.
 *
 * Anatomy:
 *
 *   div.nexa-stat                       role="group", named by its label
 *     div.nexa-stat__header
 *       span.nexa-stat__icon            optional, decorative
 *       span.nexa-stat__label           "Revenue"
 *     div.nexa-stat__value              "€12,480", with an optional small unit
 *     div.nexa-stat__footer
 *       span.nexa-stat__change          "↑ 12.5%"; screen readers hear "Up 12.5%"
 *       span.nexa-stat__help            "since last month"
 *     div.nexa-stat__chart              optional, your own small chart
 *
 *   div.nexa-stat-group                 stats side by side, in as many columns as fit
 *
 * Up isn't always good: for costs or errors set `goodWhen: "down"`, and the
 * colours turn around while the arrow stays right.
 */

export const STAT_SIZES = ["sm", "md", "lg"] as const;
export const STAT_ALIGNS = ["start", "center", "end"] as const;
export const STAT_GOOD_WHEN = ["up", "down", "none"] as const;
export const STAT_CHANGE_VARIANTS = ["plain", "badge"] as const;
export const STAT_GROUP_VARIANTS = ["plain", "divided", "cards"] as const;

export type StatSize = (typeof STAT_SIZES)[number];
export type StatAlign = (typeof STAT_ALIGNS)[number];
export type StatGoodWhen = (typeof STAT_GOOD_WHEN)[number];
export type StatChangeVariant = (typeof STAT_CHANGE_VARIANTS)[number];
export type StatGroupVariant = (typeof STAT_GROUP_VARIANTS)[number];
export type StatTrend = "up" | "down" | "flat";
export type StatTone = "good" | "bad" | "neutral";

/** How to write a number, as in `Intl.NumberFormat`: `{ style: "currency", currency: "EUR" }`. */
export type StatNumberFormat = Intl.NumberFormatOptions;

export interface StatOptions {
  size?: StatSize;
  align?: StatAlign;
  /** Which direction is good news. "down" for costs or errors; "none" leaves the colour out. */
  goodWhen?: StatGoodWhen;
  /** The change as coloured text, or in a coloured box. */
  changeVariant?: StatChangeVariant;
}

export type ResolvedStatOptions = Required<StatOptions>;

export const STAT_DEFAULTS: ResolvedStatOptions = {
  size: "md",
  align: "start",
  goodWhen: "up",
  changeVariant: "plain",
};

/** Texts for screen readers, which can't see the arrow. */
export interface StatLabels {
  up: string;
  down: string;
  flat: string;
  loading: string;
}
export const STAT_LABELS: StatLabels = { up: "Up", down: "Down", flat: "No change", loading: "Loading" };

export const STAT_CLASS = "nexa-stat";
export const STAT_GROUP_CLASS = "nexa-stat-group";

export function resolveStatOptions(options: StatOptions = {}): ResolvedStatOptions {
  return resolveOptions(STAT_DEFAULTS, options);
}

export function getStatClassName(options: StatOptions = {}): string {
  const o = resolveStatOptions(options);
  return cx(STAT_CLASS, `${STAT_CLASS}--${o.size}`, `${STAT_CLASS}--${o.align}`);
}

/** Numbers are written for the language; text stays as it is. */
export function formatStatValue(value: number | string, locale?: string, format?: StatNumberFormat): string {
  return typeof value === "number" ? new Intl.NumberFormat(locale, format).format(value) : value;
}

export function getStatTrend(change: number): StatTrend {
  return change > 0 ? "up" : change < 0 ? "down" : "flat";
}

export function getStatTone(trend: StatTrend, goodWhen: StatGoodWhen = STAT_DEFAULTS.goodWhen): StatTone {
  if (trend === "flat" || goodWhen === "none") return "neutral";
  return trend === goodWhen ? "good" : "bad";
}

const PERCENT: StatNumberFormat = { style: "unit", unit: "percent", maximumFractionDigits: 1 };

export interface StatChange {
  trend: StatTrend;
  tone: StatTone;
  /** Without a sign, as the arrow shows the direction: "12.5%". */
  text: string;
  /** Read before the text: "Up". */
  label: string;
  className: string;
  iconPath: string;
}

/** Everything about the change. `change` is in percent (12.5 is 12.5%), unless `format` says otherwise. */
export function getStatChange(
  change: number,
  options: StatOptions = {},
  settings: { locale?: string; format?: StatNumberFormat; labels?: Partial<StatLabels> } = {},
): StatChange {
  const o = resolveStatOptions(options);
  const trend = getStatTrend(change);
  const tone = getStatTone(trend, o.goodWhen);
  return {
    trend,
    tone,
    text: formatStatValue(Math.abs(change), settings.locale, settings.format ?? PERCENT),
    label: settings.labels?.[trend] ?? STAT_LABELS[trend],
    className: cx(
      `${STAT_CLASS}__change`,
      `${STAT_CLASS}__change--${tone}`,
      o.changeVariant === "badge" && `${STAT_CLASS}__change--badge`,
    ),
    iconPath: STAT_TREND_ICON_PATHS[trend],
  };
}

/** Path data (24×24 grid, 2px stroke) of the arrows. */
export const STAT_TREND_ICON_PATHS: Record<StatTrend, string> = {
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  flat: "M5 12h14",
};

// ---------- StatGroup ----------

export interface StatGroupOptions {
  /** "plain": only space between them. "divided": a line between them. "cards": a box each. */
  variant?: StatGroupVariant;
}

export const STAT_GROUP_DEFAULTS: Required<StatGroupOptions> = { variant: "plain" };

export function getStatGroupClassName(options: StatGroupOptions = {}): string {
  return cx(STAT_GROUP_CLASS, `${STAT_GROUP_CLASS}--${options.variant ?? STAT_GROUP_DEFAULTS.variant}`);
}
