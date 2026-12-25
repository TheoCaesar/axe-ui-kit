import type { ListboxOption } from "../listbox/listbox";
import { getMoneyParts } from "./money";

/** The flag that goes with a currency. Most codes start with the country; these are shared or different. */
const SHARED: Record<string, string> = { EUR: "EU", XOF: "SN", XAF: "CM", ANG: "CW", XCG: "CW" };

/** Used most in payments, so a picker starts with these. Pass your own `currencies` for others. */
export const COMMON_CURRENCIES = [
  "EUR", "USD", "GBP", "CHF", "JPY", "CNY", "AUD", "CAD", "NZD", "SEK", "NOK", "DKK", "PLN", "CZK", "HUF", "RON",
  "TRY", "ILS", "AED", "SAR", "INR", "SGD", "HKD", "KRW", "THB", "IDR", "MYR", "PHP", "BRL", "MXN", "ARS", "CLP",
  "COP", "ZAR", "NGN", "GHS", "KES", "EGP", "MAD", "XOF", "XAF",
] as const; // prettier-ignore

export function getCurrencyCountry(currency: string): string {
  return SHARED[currency] ?? currency.slice(0, 2);
}

function getName(type: "currency" | "region", code: string, locale: string | undefined): string {
  try {
    return new Intl.DisplayNames(locale ? [locale, "en"] : undefined, { type }).of(code) ?? code;
  } catch {
    return code;
  }
}
/** "Euro", in the language of `locale`. */
export const getCurrencyName = (currency: string, locale?: string): string =>
  getName("currency", currency, locale);
/** "Netherlands", in the language of `locale`. */
export const getCountryName = (country: string, locale?: string): string =>
  getName("region", country.toUpperCase(), locale);

/** "€" for EUR. */
export function getCurrencySymbol(currency: string, locale?: string): string {
  const parts = getMoneyParts(0, { currency, locale });
  return parts.find((part) => part.type === "symbol")?.text ?? currency;
}

export interface CurrencyOption extends ListboxOption {
  /** Country code of the flag. */
  country: string;
  symbol: string;
}

/** Options for a Select or Combobox. You can search them by code, name, symbol and country. */
export function getCurrencyOptions(
  currencies: readonly string[] = COMMON_CURRENCIES,
  locale?: string,
): CurrencyOption[] {
  return currencies.map((value) => {
    const country = getCurrencyCountry(value);
    const symbol = getCurrencySymbol(value, locale);
    return {
      value,
      label: value,
      description: getCurrencyName(value, locale),
      country,
      symbol,
      keywords: [getCurrencyName(value, locale), symbol, getCountryName(country, locale)],
    };
  });
}

/** What one unit is worth in the others, all from the same base: `{ EUR: 1, USD: 1.08, GBP: 0.85 }`. */
export type ExchangeRates = Readonly<Record<string, number>>;

/** Null when one of the two has no rate. */
export function getExchangeRate(rates: ExchangeRates, from: string, to: string): number | null {
  if (from === to) return 1;
  const [a, b] = [rates[from], rates[to]];
  return a && b ? b / a : null;
}

export interface ExchangeValue {
  /** What goes in. */
  amount: number | null;
  from: string;
  to: string;
}
export interface ExchangeResult extends ExchangeValue {
  /** What comes out, after the fee. */
  result: number | null;
  rate: number | null;
  /** In the currency that goes in. */
  fee: number;
}
export interface ExchangeLabels {
  from: string;
  to: string;
  swap: string;
  rate: string;
  fee: string;
  noRate: string;
  updated: string;
}
export const EXCHANGE_LABELS: ExchangeLabels = {
  from: "You send",
  to: "They get",
  swap: "Swap the currencies",
  rate: "Rate",
  fee: "Fee",
  noRate: "There is no rate for these two currencies.",
  updated: "Updated",
};
