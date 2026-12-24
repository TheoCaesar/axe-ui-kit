import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  hide,
  limitShift,
  offset,
  platform,
  shift,
  size,
} from "@floating-ui/dom";
import { resolveOptions } from "./resolve";

/**
 * Positioning for everything that floats next to something else: Tooltip,
 * Popover and Menu. The maths come from Floating UI (https://floating-ui.com),
 * the library behind Radix, Mantine and many others.
 *
 * This is the only file that imports it. The wrappers call `positionFloating`
 * and never see Floating UI, so it could be replaced here without touching them.
 *
 * What happens on every update:
 *   offset  leaves a gap between the trigger and the floating element
 *   flip    uses the opposite side when there is no room ("bottom" → "top")
 *   shift   slides along the edge to stay on screen
 *   size    publishes the free space as CSS variables (max-height for long menus)
 *   arrow   keeps the arrow pointing at the trigger
 *   hide    tells when the trigger has scrolled out of view
 */

export const FLOATING_PLACEMENTS = [
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
] as const;

export type FloatingPlacement = (typeof FLOATING_PLACEMENTS)[number];
export type FloatingSide = "top" | "right" | "bottom" | "left";

export interface FloatingOptions {
  /** Preferred side and alignment. The real one can differ when there is no room. */
  placement?: FloatingPlacement;
  /** Gap to the trigger, in px. */
  offset?: number;
  /** Shift along the trigger's edge, in px. */
  crossOffset?: number;
  /** Use the opposite side when the preferred one has no room. */
  flip?: boolean;
  /** Slide along the edge to stay on screen. */
  shift?: boolean;
  /** Smallest distance to the edge of the screen, in px. */
  collisionPadding?: number;
  /** "fixed" for triggers inside a fixed header; "absolute" otherwise. */
  strategy?: "absolute" | "fixed";
}

export const FLOATING_DEFAULTS: Required<FloatingOptions> = {
  placement: "bottom",
  offset: 8,
  crossOffset: 0,
  flip: true,
  shift: true,
  collisionPadding: 8,
  strategy: "absolute",
};

/** The few things needed from the floating element (a real HTMLElement fits). */
export interface FloatingElement {
  style: { setProperty(name: string, value: string): void };
  setAttribute(name: string, value: string): void;
  toggleAttribute(name: string, force?: boolean): boolean;
}

/** What to position against: an element, or a point (see createPointReference). */
export interface FloatingReference {
  getBoundingClientRect(): {
    x: number;
    y: number;
    width: number;
    height: number;
    top: number;
    left: number;
    right: number;
    bottom: number;
  };
  /** For a point: the element it belongs to. Its scrolling moves the point. */
  contextElement?: unknown;
}

/**
 * A reference with no size at the given screen position, e.g. the mouse for a
 * context menu. With `within` it sticks to that element: it moves along when
 * the element scrolls, and is hidden when the element is out of view.
 */
export function createPointReference(x: number, y: number, within?: FloatingReference): FloatingReference {
  const start = within?.getBoundingClientRect();
  return {
    contextElement: within,
    getBoundingClientRect: () => {
      const now = within?.getBoundingClientRect();
      const left = now && start ? x + now.left - start.left : x;
      const top = now && start ? y + now.top - start.top : y;
      return { x: left, y: top, width: 0, height: 0, top, left, right: left, bottom: top };
    },
  };
}

export function getPlacementSide(placement: FloatingPlacement): FloatingSide {
  return placement.split("-")[0] as FloatingSide;
}

/** "right-start" → "left-start" and back. Top and bottom stay. */
export function mirrorPlacement(placement: FloatingPlacement): FloatingPlacement {
  return placement.replace(/^(left|right)/, (side) =>
    side === "left" ? "right" : "left",
  ) as FloatingPlacement;
}

export interface PositionFloatingConfig {
  reference: FloatingReference;
  floating: FloatingElement;
  arrow?: FloatingElement | null;
  options?: FloatingOptions;
  /** Swap left and right in right-to-left pages. For submenus, which open in reading direction. */
  mirrorInRtl?: boolean;
  /** Called once, when the element has its first position and its available size. */
  onFirstPosition?: () => void;
}

/**
 * Places `floating` next to `reference` and keeps it there while the page
 * scrolls, resizes or changes. Returns the function that stops it.
 *
 * Results are written straight to the element, so moving never re-renders a
 * component:
 *   style left/top, data-placement (the side really used),
 *   --nexa-anchor-width, --nexa-available-width, --nexa-available-height,
 *   data-reference-hidden while the trigger is scrolled out of view.
 */
export function positionFloating(config: PositionFloatingConfig): () => void {
  const { reference, floating, arrow } = config;
  const o = resolveOptions(FLOATING_DEFAULTS, config.options);
  const padding = o.collisionPadding;
  let active = true;
  let positioned = false;

  floating.style.setProperty("position", o.strategy);
  const mirror = config.mirrorInRtl === true && platform.isRTL?.(floating as never) === true;
  const wanted = mirror ? mirrorPlacement(o.placement) : o.placement;

  // `as never`: these are real elements at runtime, but the core has no DOM types to say so.
  const update = () => {
    void computePosition(reference as never, floating as never, {
      placement: wanted,
      strategy: o.strategy,
      middleware: [
        offset({ mainAxis: o.offset, crossAxis: o.crossOffset }),
        o.flip && flip({ padding }),
        o.shift && shift({ padding, limiter: limitShift() }),
        size({
          padding,
          apply({ availableWidth, availableHeight, rects }) {
            const px = (n: number) => `${Math.max(0, Math.floor(n))}px`;
            floating.style.setProperty("--nexa-available-width", px(availableWidth));
            floating.style.setProperty("--nexa-available-height", px(availableHeight));
            floating.style.setProperty("--nexa-anchor-width", `${rects.reference.width}px`);
          },
        }),
        arrow ? arrowMiddleware({ element: arrow as never, padding: 8 }) : false,
        hide({ padding: 0 }),
      ],
    }).then(({ x, y, placement, middlewareData }) => {
      if (!active) return;
      floating.style.setProperty("left", `${Math.round(x)}px`);
      floating.style.setProperty("top", `${Math.round(y)}px`);
      floating.setAttribute("data-placement", placement);
      floating.toggleAttribute("data-reference-hidden", middlewareData.hide?.referenceHidden === true);
      if (arrow && middlewareData.arrow) {
        const { x: arrowX, y: arrowY } = middlewareData.arrow;
        arrow.style.setProperty("left", arrowX == null ? "" : `${arrowX}px`);
        arrow.style.setProperty("top", arrowY == null ? "" : `${arrowY}px`);
      }
      if (!positioned) {
        positioned = true;
        config.onFirstPosition?.();
      }
    });
  };

  const stop = autoUpdate(reference as never, floating as never, update);
  return () => {
    active = false;
    stop();
  };
}

/** Keeps `box` (with `position: fixed`) exactly around an element, also while it moves. Returns the stop function. */
export function trackRect(reference: FloatingReference, box: FloatingElement, padding = 0): () => void {
  const update = () => {
    const { left, top, width, height } = reference.getBoundingClientRect();
    box.style.setProperty("left", `${left - padding}px`);
    box.style.setProperty("top", `${top - padding}px`);
    box.style.setProperty("width", `${width + 2 * padding}px`);
    box.style.setProperty("height", `${height + 2 * padding}px`);
  };
  return autoUpdate(reference as never, box as never, update, { animationFrame: true });
}
