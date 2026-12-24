import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { nextFrame } from "../utils/motion";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless StickyBar: a bar that stays in view, such as "Save" and "Cancel"
 * below a long form.
 *
 *   span.nexa-sticky-bar__mark    no height; tells where the bar would be without sticking
 *   div.nexa-sticky-bar           data-stuck while it sticks, data-away while it is hidden
 */

export const STICKY_BAR_PLACEMENTS = ["top", "bottom"] as const;
export const STICKY_BAR_ALIGNS = ["start", "center", "end", "between"] as const;
export type StickyBarPlacement = (typeof STICKY_BAR_PLACEMENTS)[number];
export type StickyBarAlign = (typeof STICKY_BAR_ALIGNS)[number];

export interface StickyBarOptions {
  placement?: StickyBarPlacement;
  align?: StickyBarAlign;
  /** Goes away while scrolling down, and comes back while scrolling up. */
  hideOnScroll?: boolean;
  /** Rounded, with some space around it. */
  floating?: boolean;
  /** A thin line around it, or on the side of the page. */
  bordered?: boolean;
}
export const STICKY_BAR_DEFAULTS: Required<StickyBarOptions> = {
  placement: "bottom",
  align: "between",
  hideOnScroll: false,
  floating: false,
  bordered: false,
};
export const STICKY_BAR_CLASS = "nexa-sticky-bar";

export function getStickyBarClassName(options: StickyBarOptions = {}): string {
  const o = resolveOptions(STICKY_BAR_DEFAULTS, options);
  return cx(
    STICKY_BAR_CLASS,
    `${STICKY_BAR_CLASS}--${o.placement}`,
    `${STICKY_BAR_CLASS}--${o.align}`,
    o.floating && `${STICKY_BAR_CLASS}--floating`,
    o.bordered && `${STICKY_BAR_CLASS}--bordered`,
  );
}

interface StickyBarElement {
  getBoundingClientRect(): { readonly top: number; readonly bottom: number };
  toggleAttribute(name: string, on: boolean): void;
  contains(node: never): boolean;
  readonly parentElement?: unknown;
}

/** The space that a flex or grid container puts between the mark and the bar. */
function getGap(parent: unknown): number {
  const { getComputedStyle } = globalThis as unknown as {
    getComputedStyle?: (element: unknown) => { readonly rowGap: string };
  };
  if (!parent) return 0;
  return Number.parseFloat(getComputedStyle?.(parent).rowGap ?? "") || 0;
}

export interface AttachStickyBarOptions {
  doc: EventSource & { readonly activeElement: unknown };
  getOptions: () => StickyBarOptions;
  onStuckChange?: (stuck: boolean) => void;
}

/** Marks the bar while it sticks, and hides it if asked to. Returns the cleanup. */
export function attachStickyBar(
  bar: StickyBarElement,
  mark: Pick<StickyBarElement, "getBoundingClientRect">,
  { doc, getOptions, onStuckChange }: AttachStickyBarOptions,
): () => void {
  let stuck = false;
  let cancel = () => {};
  let last = mark.getBoundingClientRect().top;
  const update = () => {
    const { placement, hideOnScroll } = resolveOptions(STICKY_BAR_DEFAULTS, getOptions());
    const own = bar.getBoundingClientRect();
    const place = mark.getBoundingClientRect();
    const gap = getGap(bar.parentElement);
    const next = placement === "top" ? place.top < own.top - gap - 0.5 : place.top > own.bottom + gap + 0.5;
    if (next !== stuck) {
      stuck = next;
      bar.toggleAttribute("data-stuck", stuck);
      onStuckChange?.(stuck);
    }
    // The mark moves up while you scroll down. Small moves don't count, because fingers wobble.
    const moved = place.top - last;
    if (Math.abs(moved) < 6 && stuck) return;
    last = place.top;
    const away = hideOnScroll && stuck && moved < 0 && !bar.contains(doc.activeElement as never);
    bar.toggleAttribute("data-away", away);
  };
  const onScroll = () => {
    cancel();
    cancel = nextFrame(update);
  };
  update();
  // Capture: also hears a box that scrolls, not only the page.
  doc.addEventListener("scroll", onScroll, true);
  return () => {
    cancel();
    doc.removeEventListener("scroll", onScroll, true);
  };
}
