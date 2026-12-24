import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless LoadingOverlay: a veil over a part of the page while it is busy.
 *
 *   div.nexa-loading-overlay
 *     div.nexa-loading-overlay__content    `inert` and aria-busy while loading
 *     div.nexa-loading-overlay__status     role="status", always there
 *       div.nexa-loading-overlay__veil     the loader and its text
 */

export const LOADING_OVERLAY_VEILS = ["light", "strong"] as const;
/** How much of what is below still shows. */
export type LoadingOverlayVeil = (typeof LOADING_OVERLAY_VEILS)[number];

export interface LoadingOverlayOptions {
  veil?: LoadingOverlayVeil;
  /** Blurs what is below. */
  blur?: boolean;
  /** Covers the whole window. */
  fullScreen?: boolean;
}
export const LOADING_OVERLAY_DEFAULTS: Required<LoadingOverlayOptions> = {
  veil: "light",
  blur: false,
  fullScreen: false,
};
export const LOADING_OVERLAY_CLASS = "nexa-loading-overlay";
export const LOADING_OVERLAY_LABEL = "Loading…";
/** The veil waits this long, in ms, so that something fast doesn't flicker. */
export const LOADING_OVERLAY_DELAY = 150;

export function getLoadingOverlayClassName(options: LoadingOverlayOptions = {}): string {
  const o = resolveOptions(LOADING_OVERLAY_DEFAULTS, options);
  return cx(
    LOADING_OVERLAY_CLASS,
    `${LOADING_OVERLAY_CLASS}--${o.veil}`,
    o.blur && `${LOADING_OVERLAY_CLASS}--blur`,
    o.fullScreen && `${LOADING_OVERLAY_CLASS}--full-screen`,
  );
}

interface BusyElement {
  contains(node: never): boolean;
  toggleAttribute(name: string, on: boolean): void;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
}
interface BusyDocument {
  readonly activeElement: unknown;
  readonly body: unknown;
}

/**
 * Nothing in `content` can be used until the returned function is called.
 * The focus then goes back to where it was, unless the user moved on.
 */
export function setBusy(content: BusyElement, doc: BusyDocument): () => void {
  const active = doc.activeElement as { focus?(options: { preventScroll: boolean }): void } | null;
  const had = active !== null && content.contains(active as never);
  content.toggleAttribute("inert", true);
  content.setAttribute("aria-busy", "true");
  return () => {
    content.toggleAttribute("inert", false);
    content.removeAttribute("aria-busy");
    const now = doc.activeElement;
    if (had && (!now || now === doc.body || now === active)) active.focus?.({ preventScroll: true });
  };
}
