import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless StoreButton: "Download on the App Store" and the like.
 *
 *   a.nexa-store-button
 *     svg.nexa-store-button__logo
 *     span.nexa-store-button__text
 *       span.nexa-store-button__overline   "Download on the"
 *       span.nexa-store-button__name       "App Store"
 */

export const STORE_BUTTON_STORES = [
  "app-store",
  "google-play",
  "mac-app-store",
  "microsoft-store",
  "galaxy-store",
  "appgallery",
] as const;
export const STORE_BUTTON_VARIANTS = ["filled", "outline"] as const;
export const STORE_BUTTON_SIZES = ["md", "lg"] as const;
export type StoreButtonStore = (typeof STORE_BUTTON_STORES)[number];
export type StoreButtonVariant = (typeof STORE_BUTTON_VARIANTS)[number];
export type StoreButtonSize = (typeof STORE_BUTTON_SIZES)[number];

export interface StoreButtonOptions {
  /** "filled" is black, and white in the dark theme. */
  variant?: StoreButtonVariant;
  size?: StoreButtonSize;
}
export const STORE_BUTTON_DEFAULTS: Required<StoreButtonOptions> = { variant: "filled", size: "md" };
export const STORE_BUTTON_CLASS = "nexa-store-button";

const APPLE =
  "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";
const PLAY =
  "M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z";
/** Not the logo of a store but a shopping bag; the name says which store it is. */
const BAG =
  "M8 7V6a4 4 0 0 1 8 0v1h3a1 1 0 0 1 1 .93l.9 12A2 2 0 0 1 18.9 22H5.1a2 2 0 0 1-2-2.07l.9-12A1 1 0 0 1 5 7zm1.8 0h4.4V6a2.2 2.2 0 0 0-4.4 0z";

export interface StoreButtonView {
  overline: string;
  name: string;
  /** SVG path data (24×24, filled). */
  icon: string;
}
export const STORE_BUTTON_VIEWS: Record<StoreButtonStore, StoreButtonView> = {
  "app-store": { overline: "Download on the", name: "App Store", icon: APPLE },
  "google-play": { overline: "Get it on", name: "Google Play", icon: PLAY },
  "mac-app-store": { overline: "Download on the", name: "Mac App Store", icon: APPLE },
  "microsoft-store": {
    overline: "Get it from",
    name: "Microsoft",
    icon: "M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z",
  },
  "galaxy-store": { overline: "Available on", name: "Galaxy Store", icon: BAG },
  appgallery: { overline: "Explore it on", name: "AppGallery", icon: BAG },
};

export function getStoreButtonClassName(options: StoreButtonOptions = {}): string {
  const o = resolveOptions(STORE_BUTTON_DEFAULTS, options);
  return cx(STORE_BUTTON_CLASS, `${STORE_BUTTON_CLASS}--${o.variant}`, `${STORE_BUTTON_CLASS}--${o.size}`);
}
