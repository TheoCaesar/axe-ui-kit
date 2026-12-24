import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { resolveOptions } from "../utils/resolve";
import { delay } from "../utils/timer";

/**
 * Headless OfflineBanner: tells when the internet is gone, and when it is back.
 *
 *   div.nexa-offline[role=status]       always there, so that a change is read aloud
 *     div.nexa-offline__bar             only when there is something to tell
 *       svg, span.nexa-offline__text, button
 */

export const OFFLINE_BANNER_PLACEMENTS = ["top", "bottom", "static"] as const;
export type OfflineBannerPlacement = (typeof OFFLINE_BANNER_PLACEMENTS)[number];
/** "restored": back online, for a few seconds. */
export type OfflineStatus = "online" | "offline" | "restored";

export interface OfflineBannerOptions {
  /** At the top or bottom of the window, or "static": where you put it. */
  placement?: OfflineBannerPlacement;
}
export const OFFLINE_BANNER_DEFAULTS: Required<OfflineBannerOptions> = { placement: "bottom" };
export const OFFLINE_BANNER_CLASS = "nexa-offline";
/** How long "you are back online" stays, in ms. */
export const OFFLINE_RESTORED_TIME = 3000;

export interface OfflineLabels {
  offline: string;
  restored: string;
  retry: string;
}
export const OFFLINE_LABELS: OfflineLabels = {
  offline: "You are offline. Some things may not work.",
  restored: "You are back online.",
  retry: "Try again",
};
export const OFFLINE_ICON_PATHS: Record<"offline" | "restored", string> = {
  offline:
    "M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-11.3-3.8M12 20h.01",
  restored: "M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 14 0M2 8.8a15 15 0 0 1 20 0M12 20h.01",
};

export function getOfflineBannerClassName(options: OfflineBannerOptions = {}): string {
  const { placement } = resolveOptions(OFFLINE_BANNER_DEFAULTS, options);
  return cx(OFFLINE_BANNER_CLASS, `${OFFLINE_BANNER_CLASS}--${placement}`);
}

const host = globalThis as unknown as Partial<EventSource> & { navigator?: { readonly onLine?: boolean } };

/** Is there a network? True when the browser can't tell. */
export function isOnline(): boolean {
  return host.navigator?.onLine !== false;
}

/** Calls back when the browser goes offline or online. Returns the cleanup. */
export function watchOnline(onChange: (online: boolean) => void): () => void {
  const on = () => onChange(true);
  const off = () => onChange(false);
  host.addEventListener?.("online", on);
  host.addEventListener?.("offline", off);
  return () => {
    host.removeEventListener?.("online", on);
    host.removeEventListener?.("offline", off);
  };
}

/** Turns "online: yes or no" into what to show, with "restored" in between. */
export function createOfflineTracker(
  onStatus: (status: OfflineStatus) => void,
  restoredTime: number = OFFLINE_RESTORED_TIME,
): { set(online: boolean): void; destroy(): void } {
  let status: OfflineStatus = "online";
  let cancel = () => {};
  const change = (next: OfflineStatus) => {
    if (status !== next) onStatus((status = next));
  };
  return {
    set(online) {
      if (!online) {
        cancel();
        change("offline");
      } else if (status === "offline") {
        change("restored");
        cancel = delay(() => change("online"), restoredTime);
      }
    },
    destroy: () => cancel(),
  };
}
