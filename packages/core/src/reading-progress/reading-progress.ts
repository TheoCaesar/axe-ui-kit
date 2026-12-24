import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { getScrollProgress, watchSize, type Scroller } from "../utils/scroll";

/**
 * Headless ReadingProgress: a thin line that fills while you read.
 *
 *   div.nexa-reading-progress[role=progressbar]
 *     div.nexa-reading-progress__bar
 */

export const READING_PROGRESS_COLORS = ["primary", "accent", "success", "info", "neutral"] as const;
export const READING_PROGRESS_SIZES = ["sm", "md", "lg"] as const;
export const READING_PROGRESS_POSITIONS = ["top", "bottom", "static"] as const;
export type ReadingProgressColor = (typeof READING_PROGRESS_COLORS)[number];
export type ReadingProgressSize = (typeof READING_PROGRESS_SIZES)[number];
export type ReadingProgressPosition = (typeof READING_PROGRESS_POSITIONS)[number];

export interface ReadingProgressOptions {
  color?: ReadingProgressColor;
  size?: ReadingProgressSize;
  /** The top or bottom of the window, or "static": where you put it, such as under a Navbar. */
  position?: ReadingProgressPosition;
}
export const READING_PROGRESS_DEFAULTS: Required<ReadingProgressOptions> = {
  color: "primary",
  size: "md",
  position: "top",
};
export const READING_PROGRESS_CLASS = "nexa-reading-progress";
export const READING_PROGRESS_LABEL = "Reading progress";

export function getReadingProgressClassName(options: ReadingProgressOptions = {}): string {
  const o = resolveOptions(READING_PROGRESS_DEFAULTS, options);
  return cx(
    READING_PROGRESS_CLASS,
    `${READING_PROGRESS_CLASS}--${o.color}`,
    `${READING_PROGRESS_CLASS}--${o.size}`,
    `${READING_PROGRESS_CLASS}--${o.position}`,
  );
}

/** How much of an article was on screen, from 0 to 1. It is full when its last line is in view. */
export function getArticleProgress(
  article: { readonly top: number; readonly height: number },
  viewTop: number,
  viewHeight: number,
): number {
  const room = article.height - viewHeight;
  const read = viewTop - article.top;
  if (room <= 0) return read >= 0 || article.top + article.height <= viewTop + viewHeight ? 1 : 0;
  return Math.min(1, Math.max(0, read / room));
}

interface ReadingProgressBar {
  setAttribute(name: string, value: string): void;
  readonly style: { setProperty(name: string, value: string): void };
}

/** Fills the line. With an `article`, only that part of the page counts. */
export function attachReadingProgress(
  bar: ReadingProgressBar,
  scroller: Scroller,
  article?: { getBoundingClientRect(): { readonly top: number; readonly height: number } } | null,
): () => void {
  const update = () => {
    const progress = article
      ? getArticleProgress(article.getBoundingClientRect(), scroller.getTop(), scroller.box.clientHeight)
      : getScrollProgress(scroller.box);
    bar.style.setProperty("--nexa-progress", String(progress));
    bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
  };
  const stopSize = watchSize([article ?? scroller.box], update);
  const stop = scroller.watch(update);
  return () => {
    stopSize();
    stop();
  };
}
