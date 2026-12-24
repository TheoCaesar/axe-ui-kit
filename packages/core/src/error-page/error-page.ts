import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless ErrorPage: what people see when a page can't be shown.
 *
 *   div.nexa-error-page
 *     div.nexa-error-page__media          an icon or your own picture
 *     p.nexa-error-page__code             "404"
 *     h1.nexa-error-page__title
 *     div.nexa-error-page__description
 *     div.nexa-error-page__actions        a way out: a button or link
 *     p.nexa-error-page__reference        a number to give to support
 */

export const ERROR_PAGE_CODES = ["404", "403", "500", "503", "offline"] as const;
export const ERROR_PAGE_SIZES = ["md", "lg"] as const;
export type ErrorPageCode = (typeof ERROR_PAGE_CODES)[number];
export type ErrorPageSize = (typeof ERROR_PAGE_SIZES)[number];

export interface ErrorPageOptions {
  /** "lg" fills the height of the window; "md" fits in a part of a page. */
  size?: ErrorPageSize;
}
export const ERROR_PAGE_DEFAULTS: Required<ErrorPageOptions> = { size: "md" };
export const ERROR_PAGE_CLASS = "nexa-error-page";

export interface ErrorPageText {
  title: string;
  description: string;
}
export const ERROR_PAGE_TEXTS: Record<ErrorPageCode, ErrorPageText> = {
  "404": {
    title: "We can't find this page",
    description: "The address may be wrong, or the page may have moved.",
  },
  "403": {
    title: "You can't open this page",
    description: "Your account doesn't have access. Ask the owner, or sign in with another account.",
  },
  "500": {
    title: "Something went wrong",
    description: "This is our fault, not yours. Try again in a moment.",
  },
  "503": {
    title: "We'll be right back",
    description: "We are working on the site. Please come back in a few minutes.",
  },
  offline: {
    title: "You are offline",
    description: "Check your internet connection and try again.",
  },
};
export const ERROR_PAGE_ICON_PATHS: Record<ErrorPageCode, string> = {
  "404": "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3M8.5 8.5l5 5M13.5 8.5l-5 5",
  "403":
    "M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4M12 15v2",
  "500": "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  "503":
    "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z",
  offline:
    "M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-11.3-3.8M12 20h.01",
};

export function getErrorPageClassName(options: ErrorPageOptions = {}): string {
  const { size } = resolveOptions(ERROR_PAGE_DEFAULTS, options);
  return cx(ERROR_PAGE_CLASS, `${ERROR_PAGE_CLASS}--${size}`);
}
