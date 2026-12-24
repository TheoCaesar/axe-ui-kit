import type { EventSource } from "./events";
import { nextFrame, prefersReducedMotion } from "./motion";

/**
 * Scrolling of the page or of a box in it, for everything that reacts to it:
 * ScrollToTop, ReadingProgress, StickyBar, Scrollspy and ScrollArea.
 */

/** A box that scrolls (a real HTMLElement fits). */
export interface ScrollBox extends EventSource {
  scrollTop: number;
  scrollLeft: number;
  readonly scrollHeight: number;
  readonly scrollWidth: number;
  readonly clientHeight: number;
  readonly clientWidth: number;
  scrollTo?(options: { top?: number; behavior?: "smooth" | "auto" }): void;
  getBoundingClientRect(): { readonly top: number; readonly bottom: number; readonly height: number };
}

/** `document`, described by what is used here. */
export interface ScrollDocument extends EventSource {
  readonly documentElement: unknown;
  getElementById(id: string): unknown;
}

export interface Scroller {
  /** The box, or the root of the page. */
  readonly box: ScrollBox;
  /** Where the visible part begins, from the top of the window. */
  getTop(): number;
  /** Calls back at most once per frame. Also at the start and when the window changes. Returns the cleanup. */
  watch(callback: () => void): () => void;
  scrollTo(top: number): void;
}

const host = globalThis as unknown as Partial<EventSource> & {
  ResizeObserver?: new (callback: () => void) => { observe(element: unknown): void; disconnect(): void };
};

/** The page, or `container` when only a part of the page scrolls. */
export function createScroller(doc: ScrollDocument, container?: ScrollBox | null): Scroller {
  const box = container ?? (doc.documentElement as ScrollBox);
  const source: EventSource = container ?? doc;
  return {
    box,
    getTop: () => (container ? container.getBoundingClientRect().top : 0),
    watch(callback) {
      let cancel: (() => void) | null = null;
      const onScroll = () => {
        if (cancel) return;
        let done = false;
        const stop = nextFrame(() => {
          done = true;
          cancel = null;
          callback();
        });
        if (!done) cancel = stop;
      };
      source.addEventListener("scroll", onScroll);
      host.addEventListener?.("resize", onScroll);
      callback();
      return () => {
        cancel?.();
        source.removeEventListener("scroll", onScroll);
        host.removeEventListener?.("resize", onScroll);
      };
    },
    scrollTo(top) {
      if (box.scrollTo) box.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      else box.scrollTop = top;
    },
  };
}

/** Calls back when one of these elements gets another size. Returns the cleanup. */
export function watchSize(elements: readonly unknown[], callback: () => void): () => void {
  if (!host.ResizeObserver) return () => {};
  const observer = new host.ResizeObserver(callback);
  for (const element of elements) observer.observe(element);
  return () => observer.disconnect();
}

/** How far it is scrolled, from 0 to 1. A page that fits on the screen is at 1: there is no more to see. */
export function getScrollProgress(
  box: Pick<ScrollBox, "scrollTop" | "scrollHeight" | "clientHeight">,
): number {
  const room = box.scrollHeight - box.clientHeight;
  return room <= 0 ? 1 : Math.min(1, Math.max(0, box.scrollTop / room));
}

/** The nearest box around an element that scrolls up and down, or null for the page itself. */
export function findScrollParent(element: { readonly parentElement: unknown }): ScrollBox | null {
  const { getComputedStyle } = globalThis as unknown as {
    getComputedStyle?: (element: unknown) => { overflowY: string };
  };
  type Parent = ScrollBox & { readonly parentElement: Parent | null; readonly tagName: string };
  let parent = element.parentElement as Parent | null;
  while (parent && getComputedStyle && parent.tagName !== "BODY" && parent.tagName !== "HTML") {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
}
