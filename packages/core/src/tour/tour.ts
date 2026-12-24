import type { EventSource } from "../utils/events";
import {
  positionFloating,
  trackRect,
  type FloatingElement,
  type FloatingPlacement,
  type FloatingReference,
} from "../utils/floating";
import { getFocusTrapTarget, getTabbables, type FocusContainer, type FocusableElement } from "../utils/focus";
import { Keys } from "../utils/keys";
import { openLayer } from "../utils/layer";
import { prefersReducedMotion } from "../utils/motion";

/**
 * Headless Tour: shows someone around, one part of the screen at a time.
 *
 *   div.nexa-tour                              in <body>
 *     div.nexa-tour__spotlight                 around the target; the rest is dark
 *     div.nexa-tour__panel[role=dialog]        next to the target, or in the middle without one
 *       div.nexa-tour__arrow
 *       h2.nexa-tour__title
 *       div.nexa-tour__content
 *       div.nexa-tour__footer
 *         span.nexa-tour__progress             "2 of 5"
 *         button …                             back, next, done
 *       button.nexa-tour__close
 *
 * Keyboard: Tab stays in the panel, Left and Right go back and on, Escape stops.
 */

export const TOUR_CLASS = "nexa-tour";
/** Room between the target and the edge of the light, in px. */
export const TOUR_PADDING = 6;

export interface TourLabels {
  next: string;
  back: string;
  done: string;
  close: string;
  progress: (step: number, total: number) => string;
}
export const TOUR_LABELS: TourLabels = {
  next: "Next",
  back: "Back",
  done: "Done",
  close: "Stop the tour",
  progress: (step, total) => `${step} of ${total}`,
};

/** A CSS selector, an element, or a function that returns one. Nothing: the panel is in the middle. */
export type TourTarget<T = unknown> = string | T | null | (() => T | null);

interface TourElement extends FloatingReference {
  scrollIntoView?(options: { block: "center"; inline: "nearest"; behavior: "smooth" | "auto" }): void;
}
interface TourDocument extends EventSource {
  readonly activeElement: unknown;
  readonly documentElement: { readonly clientHeight: number; readonly clientWidth: number };
  querySelector(selector: string): unknown;
}

/** Finds the element of a step. Null when there is none, or when it isn't on the page. */
export function resolveTourTarget(
  doc: Pick<TourDocument, "querySelector">,
  target: TourTarget | undefined,
): TourElement | null {
  const found = typeof target === "function" ? (target as () => unknown)() : target;
  if (typeof found === "string") return doc.querySelector(found) as TourElement | null;
  return (found as TourElement | null | undefined) ?? null;
}

export interface AttachTourOptions {
  doc: TourDocument;
  spotlight: FloatingElement;
  arrow?: FloatingElement | null;
  target?: TourTarget;
  placement?: FloatingPlacement;
  onNext: () => void;
  onBack: () => void;
}

/** Shows one step: brings the target into view, lights it up and puts the panel next to it. */
export function attachTourStep(
  panel: FloatingElement & FocusContainer & EventSource,
  { doc, spotlight, arrow, target, placement = "bottom", onNext, onBack }: AttachTourOptions,
): () => void {
  const element = resolveTourTarget(doc, target);
  const stops: Array<() => void> = [];
  spotlight.toggleAttribute("data-empty", !element);
  panel.toggleAttribute("data-center", !element);
  if (element) {
    const rect = element.getBoundingClientRect();
    const { clientHeight, clientWidth } = doc.documentElement;
    if (rect.top < 0 || rect.left < 0 || rect.bottom > clientHeight || rect.right > clientWidth)
      element.scrollIntoView?.({
        block: "center",
        inline: "nearest",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    stops.push(trackRect(element, spotlight, TOUR_PADDING));
    stops.push(
      positionFloating({
        reference: element,
        floating: panel,
        arrow,
        options: { placement, strategy: "fixed", offset: TOUR_PADDING + 12 },
        mirrorInRtl: true,
      }),
    );
  } else {
    // What an earlier step left behind.
    for (const name of ["left", "top", "position"]) panel.style.setProperty(name, "");
  }

  const onKeyDown = (event: {
    readonly key: string;
    readonly shiftKey: boolean;
    readonly target: unknown;
    preventDefault(): void;
  }) => {
    if (event.key === Keys.Tab) {
      const next = getFocusTrapTarget<FocusableElement>(
        getTabbables(panel),
        doc.activeElement,
        event.shiftKey,
        panel,
      );
      if (!next) return;
      event.preventDefault();
      next.focus();
      return;
    }
    // In a text field the arrows move the cursor.
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((event.target as { tagName?: string }).tagName ?? "")) return;
    const rtl = (panel as unknown as { closest(selector: string): unknown }).closest('[dir="rtl"]') !== null;
    if (event.key === (rtl ? Keys.ArrowLeft : Keys.ArrowRight)) onNext();
    else if (event.key === (rtl ? Keys.ArrowRight : Keys.ArrowLeft)) onBack();
    else return;
    event.preventDefault();
  };
  panel.addEventListener("keydown", onKeyDown);
  // The panel itself: its title and text are then read first.
  panel.focus({ preventScroll: true });
  return () => {
    panel.removeEventListener("keydown", onKeyDown);
    for (const stop of stops) stop();
  };
}

/** For as long as the tour is open: Escape stops it, and the focus goes back at the end. */
export function attachTour(
  root: { contains(node: never): boolean },
  { id, doc, onClose }: { id: string; doc: TourDocument; onClose: () => void },
): () => void {
  const before = doc.activeElement as Partial<FocusableElement> | null;
  const closeLayer = openLayer(doc, { id, element: root, onEscape: onClose });
  return () => {
    closeLayer();
    before?.focus?.({ preventScroll: true });
  };
}
