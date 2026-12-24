import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { readStorage, writeStorage } from "../utils/storage";

/**
 * Headless SiteBanner: one line of news across the top of a site.
 *
 *   div.nexa-site-banner[role=region]
 *     div.nexa-site-banner__body
 *       span.nexa-site-banner__icon
 *       div.nexa-site-banner__text
 *       div.nexa-site-banner__actions
 *     button.nexa-site-banner__close
 *
 * For a message about what someone just did, use an Alert or a Toast.
 */

export const SITE_BANNER_COLORS = [
  "primary",
  "accent",
  "neutral",
  "info",
  "success",
  "warning",
  "danger",
] as const;
export const SITE_BANNER_VARIANTS = ["solid", "subtle"] as const;
export const SITE_BANNER_ALIGNS = ["center", "start"] as const;
export type SiteBannerColor = (typeof SITE_BANNER_COLORS)[number];
export type SiteBannerVariant = (typeof SITE_BANNER_VARIANTS)[number];
export type SiteBannerAlign = (typeof SITE_BANNER_ALIGNS)[number];

export interface SiteBannerOptions {
  color?: SiteBannerColor;
  variant?: SiteBannerVariant;
  align?: SiteBannerAlign;
  /** Shows a close button. */
  closable?: boolean;
  /** Stays at the top while the page scrolls. */
  sticky?: boolean;
  /** A thin line around it. */
  bordered?: boolean;
}
export const SITE_BANNER_DEFAULTS: Required<SiteBannerOptions> = {
  color: "primary",
  variant: "solid",
  align: "center",
  closable: false,
  sticky: false,
  bordered: false,
};
export const SITE_BANNER_CLASS = "nexa-site-banner";
export const SITE_BANNER_LABEL = "Announcement";

export function getSiteBannerClassName(options: SiteBannerOptions = {}): string {
  const o = resolveOptions(SITE_BANNER_DEFAULTS, options);
  return cx(
    SITE_BANNER_CLASS,
    `${SITE_BANNER_CLASS}--${o.color}`,
    `${SITE_BANNER_CLASS}--${o.variant}`,
    `${SITE_BANNER_CLASS}--${o.align}`,
    o.sticky && `${SITE_BANNER_CLASS}--sticky`,
    o.bordered && `${SITE_BANNER_CLASS}--bordered`,
  );
}

/** Was the banner with this name closed before? Use a new name for new news. */
export function isSiteBannerDismissed(storageKey: string | null | undefined): boolean {
  return readStorage(storageKey) === "closed";
}
export function rememberSiteBanner(storageKey: string | null | undefined): void {
  writeStorage(storageKey, "closed");
}
