/**
 * Small buttons that every app needs: go back, close, and "more" (three dots).
 * They are a Button with an icon and a name, so they have all its options.
 */

export const MORE_BUTTON_ORIENTATIONS = ["horizontal", "vertical"] as const;
export type MoreButtonOrientation = (typeof MORE_BUTTON_ORIENTATIONS)[number];

/** SVG path data (24×24, 2px stroke). */
export const BACK_ICON_PATH = "M19 12H5M11 18l-6-6 6-6";
export const CLOSE_ICON_PATH = "M18 6 6 18M6 6l12 12";
export const MORE_ICON_PATHS: Record<MoreButtonOrientation, string> = {
  horizontal: "M5 12h.01M12 12h.01M19 12h.01",
  vertical: "M12 5h.01M12 12h.01M12 19h.01",
};

export const BACK_LABEL = "Back";
export const CLOSE_LABEL = "Close";
export const MORE_LABEL = "More actions";

/** `window`, described by what is used here. */
export interface BackWindow {
  readonly history: { readonly length: number; back(): void };
  readonly location: { assign(url: string): void };
}

/**
 * One page back. Somebody who came in through a link from outside has no page
 * to go back to in this tab, and goes to `fallbackHref`.
 */
export function goBack(win: BackWindow, fallbackHref?: string): void {
  if (win.history.length <= 1 && fallbackHref) win.location.assign(fallbackHref);
  else win.history.back();
}
