import { delay } from "./timer";

interface Entry {
  readonly isIntersecting: boolean;
}
interface Observer {
  observe(element: unknown): void;
  unobserve(element: unknown): void;
  disconnect(): void;
}
const host = globalThis as unknown as {
  IntersectionObserver?: new (
    callback: (entries: Entry[]) => void,
    options?: { root?: unknown; rootMargin?: string },
  ) => Observer;
};

export interface WatchVisibleOptions {
  /** Called when the element comes into view. */
  onVisible: () => void;
  /** Count it as visible this many px before it is. */
  distance?: number;
  /** The box that scrolls. Default: the window. */
  root?: unknown;
  /** Ask again while it stays in view. Default: only once. */
  repeat?: boolean;
}

/** Tells when an element comes into view. Returns the cleanup. */
export function watchVisible(element: unknown, options: WatchVisibleOptions): () => void {
  const { onVisible, distance = 0, root = null, repeat = false } = options;
  if (!host.IntersectionObserver) {
    // Old browsers and tests: don't keep anything from the user.
    if (!repeat) onVisible();
    return () => {};
  }
  let cancel = () => {};
  const observer = new host.IntersectionObserver(
    (entries) => {
      if (!entries[entries.length - 1]?.isIntersecting) return;
      if (!repeat) observer.disconnect();
      onVisible();
      if (!repeat) return;
      // The browser only tells about changes. Watching it anew asks again.
      observer.unobserve(element);
      cancel();
      cancel = delay(() => observer.observe(element), 100);
    },
    { root, rootMargin: `${distance}px` },
  );
  observer.observe(element);
  return () => {
    cancel();
    observer.disconnect();
  };
}
