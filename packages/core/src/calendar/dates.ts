/**
 * Date sums and texts for Calendar and DatePicker.
 *
 * A date is a string such as "2026-12-22" (ISO 8601), not a JavaScript `Date`.
 * A `Date` is a moment in time: midnight in Amsterdam is still the day before
 * in New York, so a birthday can shift by a day on its way to the server. A
 * string can't. It is also what `<input type="date">` and most APIs use, and
 * strings in this form sort correctly with < and >.
 *
 * Inside, sums are done in UTC, which has no daylight saving time.
 */
export type ISODate = string;

const DAY = 86_400_000;
const FIRST = Date.parse("0001-01-01T00:00:00Z");
const LAST = Date.parse("9999-12-31T00:00:00Z");

const toTime = (date: ISODate) => Date.parse(`${date}T00:00:00Z`);
const fromTime = (time: number): ISODate =>
  new Date(Math.min(Math.max(time, FIRST), LAST)).toISOString().slice(0, 10);

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** Is this a real date in the form "2026-12-22"? */
export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = toTime(value);
  // "2026-02-30" may silently become 2 March; then it doesn't come back the same.
  return !Number.isNaN(time) && fromTime(time) === value;
}

/** Builds a date from numbers (month 1–12), or null when it doesn't exist. */
export function createISODate(year: number, month: number, day: number): ISODate | null {
  const date = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  return isISODate(date) ? date : null;
}

/** The day a `Date` falls on in the user's own time zone. */
export function toISODate(date: Date): ISODate {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Midnight at the start of the day, in the user's own time zone. */
export function fromISODate(date: ISODate): Date {
  const { year, month, day } = getDateParts(date);
  const result = new Date(2000, month - 1, day);
  // Not in the constructor: it reads the years 0–99 as 1900–1999.
  result.setFullYear(year, month - 1, day);
  return result;
}

export function getToday(): ISODate {
  return toISODate(new Date());
}

export function getDateParts(date: ISODate): { year: number; month: number; day: number } {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return { year, month, day };
}

export function addDays(date: ISODate, days: number): ISODate {
  return fromTime(toTime(date) + days * DAY);
}

/** 31 January + 1 month = 28 (or 29) February. */
export function addMonths(date: ISODate, months: number): ISODate {
  const { year, month, day } = getDateParts(date);
  const total = year * 12 + month - 1 + months;
  const newYear = Math.floor(total / 12);
  const newMonth = (total % 12) + 1;
  if (newYear < 1) return fromTime(FIRST);
  if (newYear > 9999) return fromTime(LAST);
  for (let d = day; d > 28; d--) {
    const result = createISODate(newYear, newMonth, d);
    if (result) return result;
  }
  return `${pad(newYear, 4)}-${pad(newMonth)}-${pad(Math.min(day, 28))}`;
}

/** Number of days from `a` to `b`. */
export function getDaysBetween(a: ISODate, b: ISODate): number {
  return Math.round((toTime(b) - toTime(a)) / DAY);
}

export function startOfMonth(date: ISODate): ISODate {
  return `${date.slice(0, 7)}-01`;
}

export function endOfMonth(date: ISODate): ISODate {
  return addDays(addMonths(startOfMonth(date), 1), -1);
}

/** 0 = Sunday … 6 = Saturday, like `Date.getDay()`. */
export function getWeekday(date: ISODate): number {
  return new Date(toTime(date)).getUTCDay();
}

export function startOfWeek(date: ISODate, firstDayOfWeek: number): ISODate {
  return addDays(date, -((getWeekday(date) - firstDayOfWeek + 7) % 7));
}

/** ISO week number: week 1 is the one with the first Thursday of the year. */
export function getWeekNumber(date: ISODate): number {
  const thursday = addDays(startOfWeek(date, 1), 3);
  return Math.floor(getDaysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1;
}

export function clampDate(date: ISODate, min?: ISODate | null, max?: ISODate | null): ISODate {
  if (min && date < min) return min;
  return max && date > max ? max : date;
}

const SUNDAY_FIRST =
  /-(AG|AS|BD|BR|BS|BT|BW|BZ|CA|CO|DM|DO|ET|GT|GU|HK|HN|ID|IL|IN|JM|JP|KE|KH|KR|LA|MH|MM|MO|MT|MX|MZ|NI|NP|PA|PE|PH|PK|PR|PY|SA|SG|SV|TH|TT|TW|UM|US|VE|VI|WS|YE|ZA|ZW)\b/;

/** The first day of the week in a language and country: Sunday for en-US, Monday for en-GB. */
export function getFirstDayOfWeek(locale: string): number {
  try {
    const info = new Intl.Locale(locale).maximize() as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    if (firstDay) return firstDay % 7;
    // Browsers that don't know it.
    return SUNDAY_FIRST.test(info.toString()) ? 0 : 1;
  } catch {
    return 1;
  }
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Creating a formatter is slow and a calendar needs dozens of texts, so keep them. */
function getFormatter(locale: string, format: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(format);
  let formatter = formatters.get(key);
  if (!formatter) {
    // Some countries use another calendar by default; the grid here is the Gregorian one.
    formatter = new Intl.DateTimeFormat(locale, { ...format, calendar: "gregory", timeZone: "UTC" });
    formatters.set(key, formatter);
  }
  return formatter;
}

/** How a date looks in the text field unless you pass another format: 12/22/2026, 22/12/2026, … */
export const DATE_FORMAT: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };

export function formatDate(
  date: ISODate,
  locale: string,
  format: Intl.DateTimeFormatOptions = DATE_FORMAT,
): string {
  return getFormatter(locale, format).format(toTime(date));
}

/** The order in which people write day, month and year. */
function getDateOrder(locale: string): Array<"day" | "month" | "year"> {
  return getFormatter(locale, DATE_FORMAT)
    .formatToParts(0)
    .map((part) => part.type)
    .filter((type) => type === "day" || type === "month" || type === "year");
}

/** "MM/DD/YYYY" in the order and with the separators of the language. */
export function getDatePlaceholder(locale: string): string {
  const texts: Partial<Record<string, string>> = { day: "DD", month: "MM", year: "YYYY" };
  return getFormatter(locale, DATE_FORMAT)
    .formatToParts(0)
    .map((part) => texts[part.type] ?? part.value)
    .join("")
    .trim();
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const monthWords = new Map<string, string[][]>();

/** Per month the words that name it, taken from full dates: some languages change the word inside a date. */
function getMonthWords(locale: string, month: "long" | "short"): string[][] {
  const key = `${month} ${locale}`;
  let words = monthWords.get(key);
  if (!words) {
    const all = Array.from({ length: 12 }, (_, i) =>
      formatDate(`2026-${pad(i + 1)}-15`, locale, { month, day: "numeric" }),
    ).map((text): string[] => normalize(text).match(/\p{L}+/gu) ?? []);
    // Not "de" in "15 de enero", nor "月" in "1月15日": those are in every month.
    words = all.map((own) => own.filter((word) => !all.every((other) => other.includes(word))));
    monthWords.set(key, words);
  }
  return words;
}

/** 1–12 for "dec", "december" or "déc." in the given language; 0 when it is no month. */
function findMonth(word: string, locale: string): number {
  const text = normalize(word);
  const long = getMonthWords(locale, "long");
  for (const list of [long, getMonthWords(locale, "short")]) {
    const exact = list.findIndex((words) => words.includes(text));
    if (exact !== -1) return exact + 1;
  }
  if (text.length < 3) return 0;
  const matches = long.flatMap((words, i) => (words.some((w) => w.startsWith(text)) ? [i + 1] : []));
  return matches.length === 1 ? matches[0]! : 0;
}

/** Arabic, Hindi and other digits → 0–9. */
function toLatinDigits(text: string, locale: string): string {
  const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210);
  const own = [...digits].reverse();
  return own.length === 10 && own[0] !== "0"
    ? text.replace(/\p{Nd}/gu, (digit) => (own.includes(digit) ? String(own.indexOf(digit)) : digit))
    : text;
}

/**
 * Reads what somebody typed. Understands the order of the language
 * ("22/12/2026", "12/22/2026"), any separator, "22-12" (this year), "221226",
 * "22 Dec 2026" and "2026-12-22". Returns null for anything else, and for
 * dates that don't exist.
 */
export function parseDate(text: string, locale: string, today: ISODate = getToday()): ISODate | null {
  const tokens = toLatinDigits(text, locale).match(/\d+|[\p{L}\p{M}]+/gu) ?? [];
  let numbers = tokens.filter((token) => /\d/.test(token));
  // The last one: in French "mar. 22 déc." starts with a Tuesday that looks like March.
  const month = tokens
    .filter((token) => !/\d/.test(token))
    .map((word) => findMonth(word, locale))
    .filter(Boolean)
    .pop();
  let order = getDateOrder(locale).filter((part) => !month || part !== "month");

  const only = numbers[0];
  if (numbers.length === 1 && !month && only && (only.length === 6 || only.length === 8)) {
    // Without separators: cut into pieces.
    let at = 0;
    const yearLength = only.length - 4;
    numbers = order.map((part) => only.slice(at, (at += part === "year" ? yearLength : 2)));
  } else if (numbers[0]?.length === 4) {
    order = month ? ["year", "day"] : ["year", "month", "day"];
  } else if (numbers[numbers.length - 1]?.length === 4) {
    order = [...order.filter((part) => part !== "year"), "year"];
  } else if (numbers.length === order.length - 1) {
    order = order.filter((part) => part !== "year");
  }
  if (numbers.length !== order.length) return null;

  const parts = { year: getDateParts(today).year, month: month ?? 0, day: 0 };
  for (const [i, part] of order.entries()) {
    const number = numbers[i]!;
    parts[part] = Number(number);
    if (part !== "year") continue;
    if (number.length === 2) {
      // "26" is 2026 and "85" is 1985: at most 20 years ahead.
      const thisYear = getDateParts(today).year;
      const century = Math.floor(thisYear / 100) * 100;
      parts.year = century + parts.year;
      if (parts.year > thisYear + 20) parts.year -= 100;
    } else if (number.length !== 4) return null;
  }
  return createISODate(parts.year, parts.month, parts.day);
}
