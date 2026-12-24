import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { readStorage, writeStorage } from "../utils/storage";

/**
 * Headless CookieNotice: asks which cookies are fine, and remembers the answer.
 *
 *   section.nexa-cookie-notice[aria-labelledby]
 *     h2.nexa-cookie-notice__title
 *     div.nexa-cookie-notice__text
 *     div.nexa-cookie-notice__choices     after "Choose": a switch for each kind
 *     div.nexa-cookie-notice__actions
 *
 * "Accept all" and "Only necessary" look equally important, as European rules
 * ask. The component keeps the answer; loading (or not loading) the scripts is
 * up to the app. This is not legal advice.
 */

export const COOKIE_NOTICE_PLACEMENTS = ["bottom", "bottom-start", "bottom-end", "static"] as const;
/** A bar along the bottom, a card in a corner, or "static": where you put it. */
export type CookieNoticePlacement = (typeof COOKIE_NOTICE_PLACEMENTS)[number];

export interface CookieNoticeOptions {
  placement?: CookieNoticePlacement;
  /** A thin line around it. */
  bordered?: boolean;
}
export const COOKIE_NOTICE_DEFAULTS: Required<CookieNoticeOptions> = {
  placement: "bottom",
  bordered: false,
};
export const COOKIE_NOTICE_CLASS = "nexa-cookie-notice";
export const COOKIE_STORAGE_KEY = "nexa-cookie-choice";

export interface CookieCategoryInput {
  value: string;
  label: string;
  description?: string;
  /** Always on; nobody can turn it off. */
  required?: boolean;
}
export const COOKIE_CATEGORIES: readonly CookieCategoryInput[] = [
  {
    value: "necessary",
    label: "Necessary",
    description: "Needed for signing in, security and your settings.",
    required: true,
  },
  { value: "statistics", label: "Statistics", description: "Tells us which pages are used, without names." },
  { value: "marketing", label: "Marketing", description: "Shows ads that fit your interests." },
];

export interface CookieNoticeLabels {
  title: string;
  text: string;
  acceptAll: string;
  onlyNecessary: string;
  choose: string;
  save: string;
}
export const COOKIE_NOTICE_LABELS: CookieNoticeLabels = {
  title: "Cookies on this site",
  text: "We use cookies to make this site work. With your permission, we use some more to improve it.",
  acceptAll: "Accept all",
  onlyNecessary: "Only necessary",
  choose: "Let me choose",
  save: "Save my choice",
};

export interface CookieChoice {
  /** The kinds that are allowed, always with the required ones. */
  accepted: string[];
  /** When, as an ISO date. */
  date: string;
  version: number;
}

export function getCookieNoticeClassName(options: CookieNoticeOptions = {}): string {
  const o = resolveOptions(COOKIE_NOTICE_DEFAULTS, options);
  return cx(
    COOKIE_NOTICE_CLASS,
    `${COOKIE_NOTICE_CLASS}--${o.placement}`,
    o.bordered && `${COOKIE_NOTICE_CLASS}--bordered`,
  );
}

/** What someone chose before, or null. An answer to an older `version` doesn't count. */
export function readCookieChoice(
  storageKey: string | null = COOKIE_STORAGE_KEY,
  version = 1,
): CookieChoice | null {
  try {
    const choice = JSON.parse(readStorage(storageKey) ?? "null") as CookieChoice | null;
    return choice && choice.version === version && Array.isArray(choice.accepted) ? choice : null;
  } catch {
    return null;
  }
}

/** Forgets the answer, so that the notice asks again. For a "Cookie settings" link. */
export function clearCookieChoice(storageKey: string | null = COOKIE_STORAGE_KEY): void {
  writeStorage(storageKey, null);
}

/** Keeps the answer and returns it. The required kinds are always in it. */
export function saveCookieChoice(
  categories: readonly CookieCategoryInput[],
  accepted: readonly string[] | "all" | "necessary",
  { storageKey = COOKIE_STORAGE_KEY, version = 1 }: { storageKey?: string | null; version?: number } = {},
): CookieChoice {
  const choice: CookieChoice = {
    accepted: categories
      .filter(
        ({ value, required }) =>
          required || accepted === "all" || (accepted !== "necessary" && accepted.includes(value)),
      )
      .map(({ value }) => value),
    date: new Date().toISOString(),
    version,
  };
  writeStorage(storageKey, JSON.stringify(choice));
  return choice;
}
