import { cx } from "../utils/cx";

/**
 * Numbers of accounts and cards: checking, grouping and hiding them.
 *
 * These checks find typing mistakes. They don't tell whether an account or a
 * card exists: only a bank can.
 */

/** Total length of an IBAN per country, from the IBAN registry (iban.com/structure, May 2026). */
const IBAN_LENGTHS = Object.fromEntries(
  (
    "AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BI27 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DJ27 DK18 DO28 EE20 EG29 " +
    "ES24 FI18 FK18 FO18 FR27 GB22 GE22 GI23 GL18 GR27 GT28 HN28 HR21 HU28 IE22 IL23 IQ23 IS26 IT27 JO30 KW30 KZ20 " +
    "LB28 LC32 LI21 LT20 LU20 LV21 LY25 MC27 MD24 ME22 MK19 MN20 MR27 MT31 MU30 NI28 NL18 NO15 OM23 PK24 PL28 PS29 " +
    "PT25 QA29 RO24 RS22 RU33 SA24 SC31 SD18 SE24 SI19 SK24 SM27 SO23 ST25 SV28 TL23 TN24 TR26 UA29 VA22 VG24 XK20 YE30"
  )
    .split(" ")
    .map((one) => [one.slice(0, 2), Number(one.slice(2))]),
) as Record<string, number>;

export const IBAN_COUNTRIES: readonly string[] = Object.keys(IBAN_LENGTHS);
export const getIbanLength = (country: string): number | undefined => IBAN_LENGTHS[country];

/** Without spaces and other signs, in capitals: how to save it. */
export const cleanAccountNumber = (text: string): string => text.replace(/[^a-z0-9]/gi, "").toUpperCase();

/** "NL91 ABNA 0417 1643 00" */
export const groupNumber = (text: string, size = 4): string =>
  size > 0 ? text.replace(new RegExp(`(.{${size}})(?=.)`, "g"), "$1 ") : text;

export type IbanProblem = "empty" | "country" | "short" | "long" | "checksum";

/** Null when it is right. */
export function getIbanProblem(text: string): IbanProblem | null {
  const iban = cleanAccountNumber(text);
  if (!iban) return "empty";
  const length = IBAN_LENGTHS[iban.slice(0, 2)];
  if (!length) return iban.length < 2 ? "short" : "country";
  if (iban.length !== length) return iban.length < length ? "short" : "long";
  // Mod 97: the first four go to the back, and letters become numbers (A is 10).
  let rest = 0;
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    const value = parseInt(char, 36);
    rest = (rest * (value > 9 ? 100 : 10) + value) % 97;
  }
  return rest === 1 && /^[A-Z]{2}\d{2}/.test(iban) ? null : "checksum";
}
export const isValidIban = (text: string): boolean => getIbanProblem(text) === null;

export const ACCOUNT_NUMBER_TYPES = ["iban", "account"] as const;
export type AccountNumberType = (typeof ACCOUNT_NUMBER_TYPES)[number];
export interface AccountNumberRules {
  /** "iban", or "account" for a number with only digits. */
  type?: AccountNumberType;
  /** Length of an "account" number, such as 10. Or the shortest and longest: [8, 12]. */
  digits?: number | readonly [number, number];
  /** Only IBANs of these countries, such as ["NL", "BE"]. */
  countries?: readonly string[];
}
export interface AccountNumberLabels {
  country: string;
  notAllowed: string;
  short: string;
  long: string;
  checksum: string;
  valid: string;
}
export const ACCOUNT_NUMBER_LABELS: AccountNumberLabels = {
  country: "An IBAN starts with a country, such as NL or DE.",
  notAllowed: "Accounts in this country can't be used here.",
  short: "This number is too short.",
  long: "This number is too long.",
  checksum: "There is a mistake in this number. Check it again.",
  valid: "The number looks right",
};

const getDigits = ({ digits = [6, 17] }: AccountNumberRules): readonly [number, number] =>
  typeof digits === "number" ? [digits, digits] : digits;

/** What is typed, without what doesn't belong and not longer than it can be. */
export function cleanAccountInput(text: string, rules: AccountNumberRules = {}): string {
  if (rules.type === "account") return text.replace(/\D/g, "").slice(0, getDigits(rules)[1]);
  const iban = cleanAccountNumber(text);
  return iban.slice(0, IBAN_LENGTHS[iban.slice(0, 2)] ?? 34);
}
export const formatAccountInput = (value: string, rules: AccountNumberRules = {}): string =>
  rules.type === "account" ? value : groupNumber(value);

/** Null when it is right. An empty field is right too: `required` is for that. */
export function getAccountNumberError(
  value: string,
  rules: AccountNumberRules = {},
  labels: Partial<AccountNumberLabels> = {},
): string | null {
  const texts = { ...ACCOUNT_NUMBER_LABELS, ...labels };
  if (!value) return null;
  if (rules.type === "account") {
    const [min, max] = getDigits(rules);
    return value.length < min ? texts.short : value.length > max ? texts.long : null;
  }
  const problem = getIbanProblem(value);
  if (problem && problem !== "empty") return texts[problem];
  return rules.countries && !rules.countries.includes(value.slice(0, 2)) ? texts.notAllowed : null;
}

// ---------- Cards ----------

export const CARD_NETWORKS = [
  "visa",
  "mastercard",
  "amex",
  "discover",
  "diners",
  "jcb",
  "unionpay",
  "maestro",
  "verve",
] as const;
export type CardNetwork = (typeof CARD_NETWORKS)[number];

interface NetworkRule {
  name: string;
  /** First digits, as single numbers or ranges. */
  starts: readonly (number | readonly [number, number])[];
  lengths: readonly number[];
  groups?: readonly number[];
  cvc?: number;
}
/** The first one that fits wins, so the narrow ones come first. */
const NETWORKS: Record<CardNetwork, NetworkRule> = {
  verve: {
    name: "Verve",
    starts: [[506099, 506198], [507865, 507964], [650002, 650027]], // prettier-ignore
    lengths: [16, 18, 19],
  },
  visa: { name: "Visa", starts: [4], lengths: [13, 16, 19] },
  mastercard: { name: "Mastercard", starts: [[51, 55], [2221, 2720]], lengths: [16] }, // prettier-ignore
  amex: { name: "American Express", starts: [34, 37], lengths: [15], groups: [4, 6, 5], cvc: 4 },
  discover: { name: "Discover", starts: [6011, [644, 649], 65], lengths: [16, 19] },
  diners: { name: "Diners Club", starts: [[300, 305], 36, 38], lengths: [14, 16, 19], groups: [4, 6, 4] },
  jcb: { name: "JCB", starts: [[3528, 3589]], lengths: [16, 19] },
  unionpay: { name: "UnionPay", starts: [62], lengths: [16, 17, 18, 19] },
  maestro: { name: "Maestro", starts: [50, [56, 58], 63, 67], lengths: [12, 13, 14, 15, 16, 17, 18, 19] },
};
export const getCardNetworkName = (network: CardNetwork): string => NETWORKS[network]?.name ?? "";

/** Which network a card belongs to, from its first digits. Works while typing. */
export function getCardNetwork(number: string): CardNetwork | null {
  const digits = number.replace(/\D/g, "");
  const order = Object.keys(NETWORKS) as CardNetwork[];
  return (
    order.find((network) =>
      NETWORKS[network].starts.some((start) => {
        const [from, to] = typeof start === "number" ? [start, start] : start;
        const length = String(from).length;
        const first = Number(digits.slice(0, length));
        return digits.length >= length && first >= from && first <= to;
      }),
    ) ?? null
  );
}

/** The check digit, that finds one wrong digit and most swapped ones (Luhn). */
export function passesLuhn(number: string): boolean {
  const digits = number.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = Number(digits[digits.length - 1 - i]);
    const double = digit * 2;
    sum += i % 2 === 0 ? digit : double > 9 ? double - 9 : double;
  }
  return digits.length > 0 && sum % 10 === 0;
}

const ANY_LENGTHS = [12, 13, 14, 15, 16, 17, 18, 19];
const getLengths = (digits: string) => {
  const network = getCardNetwork(digits);
  return network ? NETWORKS[network].lengths : ANY_LENGTHS;
};
export const cleanCardNumber = (text: string): string => {
  const digits = text.replace(/\D/g, "");
  return digits.slice(0, Math.max(...getLengths(digits)));
};
/** In the groups that are on the card: 4-4-4-4, or 4-6-5 for American Express. */
export function formatCardNumber(number: string): string {
  const network = getCardNetwork(number);
  const groups = network && NETWORKS[network].groups;
  const digits = number.replace(/[^\d•]/g, "");
  if (!groups || digits.length > groups.reduce((a, b) => a + b)) return groupNumber(digits);
  let at = 0;
  return groups
    .map((size) => digits.slice(at, (at += size)))
    .filter(Boolean)
    .join(" ");
}
/** "0528" becomes "05/28", and "5" becomes "05". */
export const cleanExpiry = (text: string): string => {
  const [first = "", second] = text.split(/[/\s.-]+/);
  const digits =
    second !== undefined && /^[1-9]$/.test(first) ? `0${first}${second}` : text.replace(/\D/g, "");
  const padded = /^[2-9]/.test(digits) ? `0${digits}` : digits;
  // Browsers may fill in "05/2028".
  return padded.length === 6 && padded.slice(2, 4) === "20"
    ? padded.slice(0, 2) + padded.slice(4)
    : padded.slice(0, 4);
};
/** The slash comes right after the month, so nobody wonders if they have to type it. */
export const formatExpiry = (value: string): string =>
  value.length >= 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value;
export const getCvcLength = (number: string): number => {
  const network = getCardNetwork(number);
  return (network && NETWORKS[network].cvc) ?? 3;
};

export interface CardValue {
  /** Only digits. */
  number: string;
  /** "0528" for May 2028. */
  expiry: string;
  cvc: string;
  /** With `showName`. */
  name: string;
}
export const EMPTY_CARD: CardValue = { number: "", expiry: "", cvc: "", name: "" };
export type CardField = keyof CardValue;
export interface CardFieldsLabels {
  number: string;
  expiry: string;
  expiryPlaceholder: string;
  cvc: string;
  name: string;
  numberError: string;
  networkError: string;
  expiryError: string;
  expiredError: string;
  cvcError: string;
  nameError: string;
}
export const CARD_FIELDS_LABELS: CardFieldsLabels = {
  number: "Card number",
  expiry: "Expiry date",
  expiryPlaceholder: "MM/YY",
  cvc: "Security code",
  name: "Name on the card",
  numberError: "Check the card number.",
  networkError: "This kind of card can't be used here.",
  expiryError: "Fill in the month and the year.",
  expiredError: "This card has expired.",
  cvcError: "Check the security code.",
  nameError: "Fill in the name on the card.",
};

export interface CardRules {
  showName?: boolean;
  /** Which cards you accept. Default: all. */
  networks?: readonly CardNetwork[];
}

/** What is wrong with each field. An empty object means that everything is right. */
export function getCardErrors(
  value: CardValue,
  rules: CardRules = {},
  labels: Partial<CardFieldsLabels> = {},
  now = new Date(),
): Partial<Record<CardField, string>> {
  const texts = { ...CARD_FIELDS_LABELS, ...labels };
  const errors: Partial<Record<CardField, string>> = {};
  const { number, expiry, cvc, name } = value;
  const network = getCardNetwork(number);
  if (!getLengths(number).includes(number.length) || !passesLuhn(number)) errors.number = texts.numberError;
  else if (rules.networks && (!network || !rules.networks.includes(network)))
    errors.number = texts.networkError;
  const month = Number(expiry.slice(0, 2));
  // A card works until the last day of its month.
  if (expiry.length !== 4 || month < 1 || month > 12) errors.expiry = texts.expiryError;
  else if ((2000 + Number(expiry.slice(2))) * 12 + month < now.getFullYear() * 12 + now.getMonth() + 1)
    errors.expiry = texts.expiredError;
  if (cvc.length !== getCvcLength(number)) errors.cvc = texts.cvcError;
  if (rules.showName && !name.trim()) errors.name = texts.nameError;
  return errors;
}

// ---------- Typing in groups ----------

/**
 * Where the cursor goes after the spaces of a number were put in again: behind
 * the same character as before. `kept` tells which characters count.
 */
export function getFormattedCaret(
  typed: string,
  caret: number,
  formatted: string,
  deleting: boolean,
  kept: RegExp = /[a-z0-9]/i,
): number {
  if (caret >= typed.length) return formatted.length;
  let count = [...typed.slice(0, caret)].filter((char) => kept.test(char)).length;
  let at = 0;
  while (at < formatted.length && count > 0) if (kept.test(formatted[at++]!)) count--;
  // Typing goes on after the space, deleting stays before it.
  if (!deleting) while (at < formatted.length && !kept.test(formatted[at]!)) at++;
  return at;
}

/**
 * What is typed, without the spaces and slashes. Removing a "/" at the end takes the digit before it along, because the
 * "/" would come back at once.
 */
export function cleanTyped(
  typed: string,
  shown: string,
  clean: (text: string) => string,
  deleting: boolean,
): string {
  if (!deleting) return clean(typed);
  const onlyTheSign = shown.length === typed.length + 1 && shown.startsWith(typed);
  if (onlyTheSign && !/[a-z0-9]/i.test(shown.at(-1)!)) return clean(typed.slice(0, -1));
  // "1/" is what is left of "12/", and not somebody who types January.
  return clean(typed.replace(/[^a-z0-9]+$/i, ""));
}

// ---------- Hiding ----------

export interface MaskOptions {
  /** How many characters stay visible at the end. */
  visibleEnd?: number;
  /** And at the start, such as 2 for the country of an IBAN. */
  visibleStart?: number;
  /** Characters per group. 0 for no spaces. */
  groupSize?: number;
  /** Only two dots and the end: "•• 4300". */
  short?: boolean;
}

/** "•••• •••• •••• 4242" */
export function maskNumber(value: string, options: MaskOptions = {}): string {
  const { visibleEnd = 4, visibleStart = 0, groupSize = 4, short } = options;
  const text = cleanAccountNumber(value);
  const end = visibleEnd > 0 ? text.slice(-visibleEnd) : "";
  if (short) return `•• ${end}`;
  const hidden = Math.max(0, text.length - visibleStart - end.length);
  if (hidden === 0 && visibleStart > 0) return groupNumber(text, groupSize);
  return groupNumber(text.slice(0, visibleStart) + "•".repeat(hidden) + end, groupSize);
}

export interface MaskedNumberLabels {
  show: string;
  hide: string;
  copy: string;
  copied: string;
  /** Read in place of the dots. */
  ending: (end: string) => string;
}
export const MASKED_NUMBER_LABELS: MaskedNumberLabels = {
  show: "Show the number",
  hide: "Hide the number",
  copy: "Copy the number",
  copied: "Copied",
  ending: (end) => (end ? `Number ending in ${end}` : "Hidden number"),
};
export const MASKED_NUMBER_CLASS = "nexa-masked-number";
/** SVG path data (24×24, 2px stroke). */
export const SHOW_ICON_PATH =
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
export const HIDE_ICON_PATH =
  "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.3 4M6.6 6.7A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2";

export function getMaskedNumber(
  value: string,
  revealed: boolean,
  options: MaskOptions & { bordered?: boolean } = {},
  labels: Partial<MaskedNumberLabels> = {},
) {
  const texts = { ...MASKED_NUMBER_LABELS, ...labels };
  const end = options.visibleEnd ?? 4;
  const full = groupNumber(cleanAccountNumber(value), options.groupSize ?? 4);
  return {
    className: cx(MASKED_NUMBER_CLASS, options.bordered && `${MASKED_NUMBER_CLASS}--bordered`),
    text: revealed ? full : maskNumber(value, options),
    spoken: revealed ? full : texts.ending(end > 0 ? cleanAccountNumber(value).slice(-end) : ""),
    toggleLabel: revealed ? texts.hide : texts.show,
    iconPath: revealed ? HIDE_ICON_PATH : SHOW_ICON_PATH,
    labels: texts,
  };
}
