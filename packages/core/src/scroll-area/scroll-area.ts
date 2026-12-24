import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { watchSize, type ScrollBox } from "../utils/scroll";

/**
 * Headless ScrollArea: a box that scrolls and shows on which side there is more.
 *
 *   div.nexa-scroll-area                   data-more-top / -bottom / -left / -right
 *     div.nexa-scroll-area__viewport       scrolls; a Tab stop when there is something to scroll
 *     span.nexa-scroll-area__hint          the shadows, decorative
 *
 * It is the browser's own scrolling, so the wheel, touch and keyboard all work.
 */

export const SCROLL_AREA_ORIENTATIONS = ["vertical", "horizontal", "both"] as const;
export const SCROLL_AREA_HINTS = ["shadow", "fade", "none"] as const;
export type ScrollAreaOrientation = (typeof SCROLL_AREA_ORIENTATIONS)[number];
export type ScrollAreaHint = (typeof SCROLL_AREA_HINTS)[number];

export interface ScrollAreaOptions {
  orientation?: ScrollAreaOrientation;
  /** How it shows that there is more: a shadow at the edge, or content that fades out. */
  hint?: ScrollAreaHint;
  /** A thin line around it. */
  bordered?: boolean;
  /** Hides the bar. It still scrolls, but fewer people will notice, so keep a hint. */
  hideScrollbar?: boolean;
}
export const SCROLL_AREA_DEFAULTS: Required<ScrollAreaOptions> = {
  orientation: "vertical",
  hint: "shadow",
  bordered: false,
  hideScrollbar: false,
};
export const SCROLL_AREA_CLASS = "nexa-scroll-area";

export function getScrollAreaClassName(options: ScrollAreaOptions = {}): string {
  const o = resolveOptions(SCROLL_AREA_DEFAULTS, options);
  return cx(
    SCROLL_AREA_CLASS,
    `${SCROLL_AREA_CLASS}--${o.orientation}`,
    `${SCROLL_AREA_CLASS}--hint-${o.hint}`,
    o.bordered && `${SCROLL_AREA_CLASS}--bordered`,
    o.hideScrollbar && `${SCROLL_AREA_CLASS}--hide-scrollbar`,
  );
}

export interface ScrollEdges {
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
}

/** On which sides there is more to see. In right-to-left pages, `scrollLeft` is negative. */
export function getScrollEdges(
  box: Pick<
    ScrollBox,
    "scrollTop" | "scrollLeft" | "scrollHeight" | "scrollWidth" | "clientHeight" | "clientWidth"
  >,
): ScrollEdges {
  const down = box.scrollHeight - box.clientHeight;
  const across = box.scrollWidth - box.clientWidth;
  const left = box.scrollLeft < 0 ? across + box.scrollLeft : box.scrollLeft;
  return {
    top: box.scrollTop > 1,
    bottom: box.scrollTop < down - 1,
    left: left > 1,
    right: left < across - 1,
  };
}

interface ScrollAreaRoot {
  toggleAttribute(name: string, on: boolean): void;
}
interface ScrollAreaViewport extends ScrollBox {
  readonly children: ArrayLike<unknown>;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
}

/** Keeps the attributes of the edges up to date. Returns the cleanup. */
export function attachScrollArea(root: ScrollAreaRoot, viewport: ScrollAreaViewport): () => void {
  const update = () => {
    const edges = getScrollEdges(viewport);
    for (const side of ["top", "bottom", "left", "right"] as const)
      root.toggleAttribute(`data-more-${side}`, edges[side]);
    // Only a Tab stop when the arrow keys have something to do.
    if (Object.values(edges).some(Boolean)) viewport.setAttribute("tabindex", "0");
    else viewport.removeAttribute("tabindex");
  };
  update();
  viewport.addEventListener("scroll", update);
  const stop = watchSize([viewport, ...Array.from(viewport.children)], update);
  return () => {
    stop();
    viewport.removeEventListener("scroll", update);
  };
}
