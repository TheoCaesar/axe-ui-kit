import { normalizeSearch } from "../combobox/combobox";
import { getCountryName } from "../finance/currencies";
import type { ListboxOption } from "../listbox/listbox";
import {
  DEFAULT_PHONE_RULE,
  EXTRA_CODES,
  KEEPS_ZERO,
  PHONE_CODES,
  PHONE_COUNTRIES,
  PHONE_RULES,
  TRUNKS,
  type PhoneRule,
} from "./countries";

/**
 * Phone numbers: which country, how to write them and how to save them. The
 * value is always the international form without spaces, "+31612345678" (E.164).
 *
 *   div.nexa-input.nexa-phone
 *     div.nexa-input__control
 *       button.nexa-phone__country          flag, "+31" and an arrow; opens a list you can search
 *       input.nexa-input__native[type=tel]
 *
 * The checks find numbers that are too short or too long. Whether a number
 * exists, only a message with a code can tell.
 */

export { PHONE_CODES, PHONE_COUNTRIES };

export interface PhoneLabels {
  /** Name of the button with the flag. */
  country: (name: string) => string;
  search: string;
  noResults: string;
  short: string;
  long: string;
}
export const PHONE_LABELS: PhoneLabels = {
  country: (name) => `Country: ${name}`,
  search: "Search a country",
  noResults: "No country found",
  short: "This number is too short.",
  long: "This number is too long.",
};

export const PHONE_CLASS = "nexa-phone";

export interface PhoneNumber {
  /** ISO code, such as "NL". */
  country: string;
  /** The digits after the calling code. */
  national: string;
}

export const getPhoneCode = (country: string): string => PHONE_CODES[country] ?? "";
const getRule = (country: string): PhoneRule =>
  PHONE_RULES[country] ?? (getPhoneCode(country).startsWith("1") ? PHONE_RULES["US"]! : DEFAULT_PHONE_RULE);
/** Numbers in the islands with +1 242 and so on have three digits less. */
const getLimits = (country: string) => {
  const { min, max } = getRule(country);
  const area = /^1\d/.test(getPhoneCode(country)) ? getPhoneCode(country).length - 1 : 0;
  return { min: min - area, max: max - area };
};

/** The country of an international number, by the longest code that fits. */
export function getPhoneCountry(digits: string, preferred?: string): string | null {
  for (let length = Math.min(4, digits.length); length > 0; length--) {
    const start = digits.slice(0, length);
    if (EXTRA_CODES[start]) return EXTRA_CODES[start];
    if (preferred && getPhoneCode(preferred) === start) return preferred;
    const country = PHONE_COUNTRIES.find((one) => PHONE_CODES[one] === start);
    if (country) return country;
  }
  return null;
}

/** Splits "+31 6 12345678" or "0031…" in a country and a number. Without a code it is a number in `country`. */
export function parsePhone(text: string, country: string): PhoneNumber {
  const trimmed = text.trim();
  const digits = trimmed.replace(/\D/g, "");
  const international = trimmed.startsWith("+") ? digits : trimmed.startsWith("00") ? digits.slice(2) : null;
  if (international === null) return { country, national: digits };
  const found = getPhoneCountry(international, country);
  if (!found) return { country, national: "" };
  return { country: found, national: international.slice(getPhoneCode(found).length) };
}

/**
 * While somebody types after +1 or +7, the next digits can tell that it is another country: +1 242 is the Bahamas.
 */
export function settlePhone(phone: PhoneNumber): PhoneNumber {
  const code = getPhoneCode(phone.country);
  return code === "1" || code === "7" ? parsePhone(`+${code}${stripTrunk(phone)}`, phone.country) : phone;
}

/** Without what is only dialled inside the country, such as the 0 of 06. */
export function stripTrunk({ country, national }: PhoneNumber): string {
  const trunk = TRUNKS[country];
  if (trunk) {
    const rest = national.slice(trunk.length);
    return national.startsWith(trunk) && national.length > getLimits(country).max ? rest : national;
  }
  return KEEPS_ZERO.includes(country) ? national : national.replace(/^0+/, "");
}

/** "+31612345678", or an empty text without a number. */
export function toPhoneValue(phone: PhoneNumber): string {
  // "+4" on its way to "+44".
  if (phone.national.startsWith("+")) return "";
  const national = stripTrunk(phone);
  return national ? `+${getPhoneCode(phone.country)}${national}` : "";
}

/** In groups: "6 12 34 56 78". The 0 that people type in front goes with the first group. */
export function formatPhoneNational(national: string, country: string): string {
  if (national.startsWith("+")) return national;
  const { groups } = getRule(country);
  const lead = national.length - stripTrunk({ country, national }).length;
  const area = /^1\d/.test(getPhoneCode(country)) ? 1 : 0;
  const parts: string[] = [];
  let at = 0;
  for (let i = area; at < national.length; i++) {
    const size = groups[Math.min(i, groups.length - 1)]! + (parts.length ? 0 : lead);
    parts.push(national.slice(at, at + size));
    at += size;
  }
  return parts.join(" ");
}

/** "+31 6 12 34 56 78" */
export function formatPhone(value: string): string {
  const { country, national } = parsePhone(value, "");
  return country ? `+${getPhoneCode(country)} ${formatPhoneNational(national, country)}`.trim() : value;
}

/** What is typed: digits, and a + at the start for somebody who types the code too. */
export function cleanPhoneInput(text: string, country: string): string {
  const digits = text.replace(/\D/g, "");
  if (/^\s*\+/.test(text)) return `+${digits}`.slice(0, 16);
  if (digits.startsWith("00")) return `+${digits.slice(2)}`.slice(0, 16);
  const trunk = TRUNKS[country]?.length ?? 1;
  return digits.slice(0, Math.min(getLimits(country).max + trunk, 15));
}

export type PhoneProblem = "short" | "long";
/** Null when it can be right. An empty number is right too: `required` is for that. */
export function getPhoneProblem(value: string, country?: string): PhoneProblem | null {
  if (!value) return null;
  const phone = parsePhone(value, country ?? "");
  if (!phone.country) return "short";
  const { length } = stripTrunk(phone);
  const { min, max } = getLimits(phone.country);
  return length < min ? "short" : length > max ? "long" : null;
}
export const isValidPhone = (value: string): boolean => value !== "" && getPhoneProblem(value) === null;

export interface PhoneCountryOption extends ListboxOption {
  /** Without the +. */
  code: string;
}

/** Countries by name, with the ones that are used most on top. */
export function getPhoneCountries(
  countries: readonly string[] = PHONE_COUNTRIES,
  locale?: string,
  preferred: readonly string[] = [],
): PhoneCountryOption[] {
  const all = countries
    .filter((country) => PHONE_CODES[country])
    .map((country) => ({
      value: country,
      label: getCountryName(country, locale),
      code: PHONE_CODES[country]!,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const first = preferred.flatMap((country) => all.find((one) => one.value === country) ?? []);
  return [...first, ...all.filter((one) => !first.includes(one))];
}

/** By name, ISO code or calling code. "44" and "+44" both find the United Kingdom. */
export function searchPhoneCountries(
  options: readonly PhoneCountryOption[],
  query: string,
): readonly PhoneCountryOption[] {
  const text = normalizeSearch(query.trim());
  if (!text) return options;
  const digits = text.replace(/^(\+|00)/, "");
  if (/^\d+$/.test(digits)) return options.filter((one) => one.code.startsWith(digits));
  return options.filter(
    (one) => normalizeSearch(one.label).includes(text) || one.value.toLowerCase() === text,
  );
}
