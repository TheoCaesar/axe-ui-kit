import { cx } from "../utils/cx";
import { getSurfaceClassName, type SurfaceOptions } from "../utils/surface";

/**
 * Headless PageHeader: the top of a page in an app. Where you are, what it is
 * and what you can do here.
 *
 *   header.nexa-page-header
 *     div.nexa-page-header__cover        a picture or colour above it
 *     div.nexa-page-header__nav          the way back, or a Breadcrumb
 *     div.nexa-page-header__main
 *       div.nexa-page-header__media      icon or avatar
 *       div.nexa-page-header__text
 *         div.nexa-page-header__title-row > h1, badges
 *         p.nexa-page-header__description
 *         div.nexa-page-header__meta     small facts: owner, date
 *       div.nexa-page-header__actions
 *     div.nexa-page-header__below        tabs or a FilterBar
 */

export const PAGE_HEADER_SIZES = ["sm", "md", "lg"] as const;
export const PAGE_HEADER_ALIGNS = ["start", "center"] as const;
export type PageHeaderSize = (typeof PAGE_HEADER_SIZES)[number];
export type PageHeaderAlign = (typeof PAGE_HEADER_ALIGNS)[number];
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface PageHeaderOptions extends SurfaceOptions {
  size?: PageHeaderSize;
  align?: PageHeaderAlign;
  /** Stays at the top while the page scrolls. */
  sticky?: boolean;
}
export const PAGE_HEADER_CLASS = "nexa-page-header";
export const PAGE_HEADER_BACK_ICON_PATH = "M19 12H5M12 19l-7-7 7-7";

export function getPageHeaderClassName(options: PageHeaderOptions = {}): string {
  const { size = "md", align = "start", sticky, variant = "plain", bordered } = options;
  return cx(
    getSurfaceClassName(PAGE_HEADER_CLASS, { variant, bordered }),
    `${PAGE_HEADER_CLASS}--${size}`,
    align === "center" && `${PAGE_HEADER_CLASS}--center`,
    sticky && `${PAGE_HEADER_CLASS}--sticky`,
  );
}
/** A number, also when it comes from an attribute, and never outside 1–6. */
export const toHeadingLevel = (
  level: number | string | undefined,
  fallback: HeadingLevel = 1,
): HeadingLevel => {
  const value = Math.round(Number(level));
  return value >= 1 && value <= 6 ? (value as HeadingLevel) : fallback;
};
