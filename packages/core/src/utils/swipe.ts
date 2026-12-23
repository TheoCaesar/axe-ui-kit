import type { EventSource } from "./events";

/**
 * Swipe to dismiss, for drawers and toasts. The element follows the finger
 * through the CSS variable --nexa-swipe (px); letting go either dismisses it
 * or lets it glide back.
 */
export type SwipeDirection = "left" | "right" | "up" | "down";

/** Dismiss after dragging this share of the element's size… */
export const SWIPE_DISTANCE_RATIO = 0.4;
/** …or after a quick flick, in px per ms. */
export const SWIPE_VELOCITY = 0.5;

/** Distance moved in the dismissing direction. Never negative. */
export function getSwipeDistance(direction: SwipeDirection, dx: number, dy: number): number {
  const moved = { left: -dx, right: dx, up: -dy, down: dy }[direction];
  return Math.max(0, moved);
}

export function shouldDismissSwipe(distance: number, size: number, durationMs: number): boolean {
  if (distance <= 0) return false;
  const velocity = distance / Math.max(1, durationMs);
  return distance >= size * SWIPE_DISTANCE_RATIO || (distance > 10 && velocity >= SWIPE_VELOCITY);
}

interface SwipePointerEvent {
  readonly pointerId: number;
  readonly pointerType: string;
  readonly isPrimary: boolean;
  readonly clientX: number;
  readonly clientY: number;
  readonly target: unknown;
}

/** The parts of an HTMLElement that are used here. */
export interface SwipeElement extends EventSource {
  readonly offsetWidth: number;
  readonly offsetHeight: number;
  style: { setProperty(name: string, value: string): void; removeProperty(name: string): string };
  toggleAttribute(name: string, force?: boolean): boolean;
  setPointerCapture?(pointerId: number): void;
}

export interface SwipeOptions {
  getDirection: () => SwipeDirection;
  /** Return false to ignore a press, e.g. a mouse press outside the drag handle. */
  canStart: (event: { pointerType: string; target: unknown }) => boolean;
  onDismiss: () => void;
}

/** Adds the gesture to an element. Returns the function that removes it. */
export function attachSwipe(element: SwipeElement, options: SwipeOptions): () => void {
  let start: { id: number; x: number; y: number; time: number; captured: boolean } | null = null;
  let distance = 0;

  const reset = () => {
    start = null;
    distance = 0;
    element.toggleAttribute("data-swiping", false);
    element.style.removeProperty("--nexa-swipe");
  };
  const onDown = (event: SwipePointerEvent) => {
    if (!event.isPrimary || !options.canStart(event)) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY, time: Date.now(), captured: false };
    distance = 0;
  };
  const onMove = (event: SwipePointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    distance = getSwipeDistance(options.getDirection(), event.clientX - start.x, event.clientY - start.y);
    // A few px of slack, so a tap on a button is still a tap.
    if (distance > 4 && !start.captured) {
      start.captured = true;
      element.setPointerCapture?.(event.pointerId);
      element.toggleAttribute("data-swiping", true);
    }
    if (start.captured) element.style.setProperty("--nexa-swipe", `${distance}px`);
  };
  const onUp = (event: SwipePointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    const horizontal = ["left", "right"].includes(options.getDirection());
    const size = horizontal ? element.offsetWidth : element.offsetHeight;
    const dismiss = start.captured && shouldDismissSwipe(distance, size, Date.now() - start.time);
    if (dismiss) {
      // Keep --nexa-swipe, so the exit animation continues from the finger's position.
      start = null;
      element.toggleAttribute("data-swiping", false);
      options.onDismiss();
    } else {
      reset();
    }
  };

  reset(); // an earlier swipe may have left its position behind
  element.addEventListener("pointerdown", onDown);
  element.addEventListener("pointermove", onMove);
  element.addEventListener("pointerup", onUp);
  element.addEventListener("pointercancel", reset);
  return () => {
    element.removeEventListener("pointerdown", onDown);
    element.removeEventListener("pointermove", onMove);
    element.removeEventListener("pointerup", onUp);
    element.removeEventListener("pointercancel", reset);
  };
}
