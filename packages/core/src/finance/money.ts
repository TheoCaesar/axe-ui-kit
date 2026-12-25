import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Money: writing it, adding it up, and showing it.
 *
 * Amounts are plain numbers in the main unit: 12.5 is €12.50. Every sum is
 * rounded to the smallest coin of the currency, so 0.1 + 0.2 is 0.3 here. For
 * the books themselves, count in cents on your server.
 */

export const MONEY_SIGNS = ["auto", "always", "never", "accounting"] as const;
/** "auto": only a minus. "always": a plus too. "accounting": (€5.00) for −€5.00. */
export type MoneySign = (typeof MONEY_SIGNS)[number];
/** "auto" leaves ",00" out, "never" rounds to whole amounts. Or a number of decimals, such as 4 for a rate. */
export type MoneyDecimals = "always" | "auto" | "never" | number;

export interface MoneyFormat {
  /** ISO code, such as "EUR". */
  currency: string;
  /** Such as "nl". Default: the language of the browser. */
  locale?: string;
  sign?: MoneySign;
  decimals?: MoneyDecimals;
  /** Short: €1.2M. */
  compact?: boolean;
  /** Letter of a short amount: K and M, or with `false` k and m. Default: as the language writes it. */
  uppercase?: boolean;
  /** "symbol" is €, "code" is EUR. */
  currencyDisplay?: "symbol" | "code";
}

const digitsCache = new Map<string, number>();
/** How many decimals a currency has: 2 for EUR, 0 for JPY, 3 for KWD. */
export function getCurrencyDecimals(currency: string): number {
  let digits = digitsCache.get(currency);
  if (digits === undefined) {
    try {
      digits =
        new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
          .maximumFractionDigits ?? 2;
    } catch {
      digits = 2;
    }
    digitsCache.set(currency, digits);
  }
  return digits;
}

/** Rounds to the smallest coin, half away from zero: 1.005 becomes 1.01. */
export function roundMoney(value: number, currency: string): number {
  const factor = 10 ** getCurrencyDecimals(currency);
  const scaled = Math.abs(value) * factor;
  // 1.005 is 1.00499999999999989… to a computer, so give it a tiny push.
  return (Math.sign(value) * Math.round(scaled + scaled * Number.EPSILON * 2)) / factor || 0;
}

export function addMoney(values: readonly number[], currency: string): number {
  const factor = 10 ** getCurrencyDecimals(currency);
  return values.reduce((sum, value) => sum + Math.round(roundMoney(value, currency) * factor), 0) / factor;
}

export type MoneyPartType = "symbol" | "whole" | "fraction";
export interface MoneyPart {
  type: MoneyPartType;
  text: string;
}

const formatters = new Map<string, Intl.NumberFormat>();
function getFormatter(value: number, format: MoneyFormat): Intl.NumberFormat {
  const { currency, locale, sign = "auto", decimals = "always", compact, currencyDisplay } = format;
  const own = getCurrencyDecimals(currency);
  const digits =
    typeof decimals === "number"
      ? decimals
      : decimals === "never" || (decimals === "auto" && Number.isInteger(roundMoney(value, currency)))
        ? 0
        : own;
  const key = [locale, currency, sign, digits, compact, currencyDisplay].join("|");
  let formatter = formatters.get(key);
  if (!formatter) {
    const options: Intl.NumberFormatOptions = {
      signDisplay: sign === "always" ? "exceptZero" : sign === "never" ? "never" : "auto",
      currencySign: sign === "accounting" ? "accounting" : "standard",
      ...(compact
        ? { notation: "compact", maximumFractionDigits: 1 }
        : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    };
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: currencyDisplay === "code" ? "code" : "narrowSymbol",
      ...options,
    });
    formatters.set(key, formatter);
  }
  return formatter;
}

/** Only letters such as K, M or bn. A word, such as the German "Mio.", stays as it is. */
const changeCase = (text: string, uppercase: boolean | undefined) =>
  uppercase === undefined || !/^[a-z]{1,2}$/i.test(text)
    ? text
    : uppercase
      ? text.toUpperCase()
      : text.toLowerCase();

/** The amount in pieces, in the order of the language, so the cents or the symbol can look different. */
export function getMoneyParts(value: number, format: MoneyFormat): MoneyPart[] {
  const parts: MoneyPart[] = [];
  for (const { type, value: written } of getFormatter(value, format).formatToParts(value)) {
    const text = type === "compact" ? changeCase(written, format.uppercase) : written;
    const kind: MoneyPartType =
      type === "currency" ? "symbol" : type === "decimal" || type === "fraction" ? "fraction" : "whole";
    // A real minus: it is as wide as a plus, and screen readers say "minus".
    const shown = type === "minusSign" ? "−" : text;
    const last = parts.at(-1);
    if (last?.type === kind) last.text += shown;
    else parts.push({ type: kind, text: shown });
  }
  return parts;
}

/** `formatMoney(-12.5, { currency: "EUR" })` is "−€12.50". */
export function formatMoney(value: number, format: MoneyFormat): string {
  return getMoneyParts(value, format)
    .map((part) => part.text)
    .join("");
}

// ---------- Amount ----------

export const AMOUNT_SIZES = ["inherit", "sm", "md", "lg", "xl"] as const;
export type AmountSize = (typeof AMOUNT_SIZES)[number];
export const AMOUNT_COLORS = ["none", "income", "both", "muted"] as const;
/** "income" makes money that comes in green, as most banks do. "both" makes money that goes out red as well. "muted" is grey, for money that didn't move. */
export type AmountColor = (typeof AMOUNT_COLORS)[number];

export interface AmountOptions {
  size?: AmountSize;
  color?: AmountColor;
  /** Smaller cents. */
  smallCents?: boolean;
  /** Dots in place of the amount, for when somebody is looking over your shoulder. */
  hidden?: boolean;
  /** A line through it, for an old price. For a payment that failed, `color="muted"` is easier to read. */
  crossed?: boolean;
}
export const AMOUNT_DEFAULTS: Required<AmountOptions> = {
  size: "inherit",
  color: "none",
  smallCents: false,
  hidden: false,
  crossed: false,
};
export const AMOUNT_CLASS = "nexa-amount";
export const AMOUNT_HIDDEN_LABEL = "Hidden amount";
export const HIDDEN_AMOUNT = "••••••";

export interface AmountView {
  className: string;
  parts: MoneyPart[];
  /** For screen readers, in one piece. */
  text: string;
}

export function getAmountView(
  value: number,
  format: MoneyFormat,
  options: AmountOptions = {},
  hiddenLabel = AMOUNT_HIDDEN_LABEL,
): AmountView {
  const o = resolveOptions(AMOUNT_DEFAULTS, options);
  const rounded = roundMoney(value, format.currency);
  const tone =
    o.color === "muted"
      ? "muted"
      : o.hidden || o.color === "none" || rounded === 0
        ? undefined
        : rounded > 0
          ? "positive"
          : o.color === "both" && "negative";
  return {
    className: cx(
      AMOUNT_CLASS,
      `${AMOUNT_CLASS}--${o.size}`,
      tone && `${AMOUNT_CLASS}--${tone}`,
      o.smallCents && `${AMOUNT_CLASS}--small-cents`,
      o.hidden && `${AMOUNT_CLASS}--hidden`,
      o.crossed && `${AMOUNT_CLASS}--crossed`,
    ),
    parts: o.hidden ? [{ type: "whole", text: HIDDEN_AMOUNT }] : getMoneyParts(value, format),
    text: o.hidden ? hiddenLabel : formatMoney(value, format),
  };
}
