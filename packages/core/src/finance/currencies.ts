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

export const CURRENCY_GROUPS = ["continent", "letter", "major", "none"] as const;
/** "major" is: the eight that are traded most, and the others. */
export type CurrencyGroup = (typeof CURRENCY_GROUPS)[number];
export interface CurrencyGroupLabels {
  africa: string;
  asia: string;
  europe: string;
  northAmerica: string;
  oceania: string;
  southAmerica: string;
  major: string;
  other: string;
}
export const CURRENCY_GROUP_LABELS: CurrencyGroupLabels = {
  africa: "Africa",
  asia: "Asia",
  europe: "Europe",
  northAmerica: "North America",
  oceania: "Oceania",
  southAmerica: "South America",
  major: "Major currencies",
  other: "Other currencies",
};
/** A shorter list has no headings, unless you ask for them. */
const GROUPED_FROM = 11;
const MAJOR = ["USD", "EUR", "JPY", "GBP", "CHF", "CAD", "AUD", "NZD"];

export const CONTINENTS = ["africa", "asia", "europe", "northAmerica", "oceania", "southAmerica"] as const;
export type Continent = (typeof CONTINENTS)[number];
/** The names are in our labels: Chrome doesn't know them, though `Intl.DisplayNames` should. */
const CONTINENT_COUNTRIES: Record<Continent, string> = {
  africa: "AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SC SD SL SN SO SS ST SZ TD TG TN TZ UG ZA ZM ZW",
  asia:
    "AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE",
  europe: "AL BA BG BY CH CZ DK EU FO GB GI HR HU IS LT LV MD MK NO PL RO RS RU SE UA",
  northAmerica: "AG AI AW BB BM BS BZ CA CR CU CW DM DO GD GL GT HN HT JM KN KY LC MX NI PA PR SV SX TT US VC VG VI",
  oceania: "AU CK FJ KI NC NR NZ PF PG SB TO TV VU WS",
  southAmerica: "AR BO BR CL CO EC FK GY PE PY SR UY VE",
}; // prettier-ignore
/** Shared by several countries, so the first letters are not a country. */
const SHARED_CONTINENT: Record<string, Continent> = { XPF: "oceania", XCD: "northAmerica" };

/** Undefined when we don't know it. */
export function getCurrencyContinent(currency: string): Continent | undefined {
  const country = getCurrencyCountry(currency);
  return (
    SHARED_CONTINENT[currency] ??
    CONTINENTS.find((one) => CONTINENT_COUNTRIES[one].split(" ").includes(country))
  );
}

export interface CurrencyListOptions {
  /** Default: "continent" for more than ten currencies, and else "none". */
  groupBy?: CurrencyGroup;
  labels?: Partial<CurrencyGroupLabels>;
}

/**
 * Options for a Select or Combobox. You can search them by code, name, symbol, country and continent. In groups they
 * are in the order of the alphabet, and without groups in your order.
 */
export function getCurrencyOptions(
  currencies: readonly string[] = COMMON_CURRENCIES,
  locale?: string,
  { groupBy = currencies.length < GROUPED_FROM ? "none" : "continent", labels }: CurrencyListOptions = {},
): CurrencyOption[] {
  const texts = { ...CURRENCY_GROUP_LABELS, ...labels };
  const options = currencies.map((value) => {
    const place = getCurrencyContinent(value);
    const continent = place && texts[place];
    const group = {
      continent: continent ?? texts.other,
      letter: value.slice(0, 1),
      major: MAJOR.includes(value) ? texts.major : texts.other,
      none: undefined,
    }[groupBy];
    const country = getCurrencyCountry(value);
    const symbol = getCurrencySymbol(value, locale);
    return {
      value,
      label: value,
      description: getCurrencyName(value, locale),
      country,
      symbol,
      group,
      keywords: [getCurrencyName(value, locale), symbol, getCountryName(country, locale), continent ?? ""],
    };
  });
  if (groupBy === "none") return options;
  // What has no place of its own comes last, and the major ones come first.
  const rank = ({ group }: CurrencyOption) => (group === texts.major ? 0 : group === texts.other ? 2 : 1);
  return options.sort(
    (a, b) => rank(a) - rank(b) || a.group!.localeCompare(b.group!, locale) || a.value.localeCompare(b.value),
  );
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
