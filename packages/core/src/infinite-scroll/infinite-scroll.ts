/**
 * Headless InfiniteScroll: loads more when you come near the end of a list.
 *
 *   div.nexa-infinite-scroll
 *     your list
 *     div.nexa-infinite-scroll__mark    no height; coming near it loads more
 *     div.nexa-infinite-scroll__status  role="status": loading, or the end
 *     button                            "Load more", or "Try again"
 */

export const INFINITE_SCROLL_MODES = ["auto", "button"] as const;
/** "auto": while scrolling. "button": only after a press, so people can reach what is below the list. */
export type InfiniteScrollMode = (typeof INFINITE_SCROLL_MODES)[number];

export interface InfiniteScrollLabels {
  loading: string;
  more: string;
  end: string;
  error: string;
  retry: string;
}
export const INFINITE_SCROLL_LABELS: InfiniteScrollLabels = {
  loading: "Loading more…",
  more: "Load more",
  end: "You have seen everything",
  error: "Could not load more",
  retry: "Try again",
};
export const INFINITE_SCROLL_CLASS = "nexa-infinite-scroll";
/** Starts to load this many px before the end is in view. */
export const INFINITE_SCROLL_DISTANCE = 200;

export interface InfiniteScrollState {
  hasMore: boolean;
  loading: boolean;
  error: boolean;
  mode?: InfiniteScrollMode;
  /** Load this many times by itself, and then show the button. */
  autoLoads?: number;
  /** How many times it has loaded. */
  loads?: number;
}
export type InfiniteScrollView = "loading" | "error" | "end" | "button" | "auto";

/** What to show at the end of the list. */
export function getInfiniteScrollView(state: InfiniteScrollState): InfiniteScrollView {
  const { hasMore, loading, error, mode = "auto", autoLoads = Infinity, loads = 0 } = state;
  if (loading) return "loading";
  if (error) return "error";
  if (!hasMore) return "end";
  return mode === "button" || loads >= autoLoads ? "button" : "auto";
}
