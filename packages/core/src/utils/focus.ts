/**
 * Focus helpers shared by components that manage focus (Dialog, Tabs).
 *
 * The core has no DOM types, so these functions describe the few element
 * features they need as small interfaces ("structural typing"). A real
 * HTMLElement fits them, and tests can pass plain objects.
 */

/** CSS selector for elements that can normally receive keyboard focus. */
export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "summary",
  '[contenteditable]:not([contenteditable="false"])',
  "[tabindex]",
].join(",");

/** What `filterTabbable` needs to know about an element. */
export interface FocusCandidate {
  tabIndex: number;
  closest(selector: string): unknown;
}

/**
 * Keeps elements reachable with Tab: drops tabindex="-1" and anything inside
 * a `hidden` or `inert` subtree. (Elements hidden only by CSS are not
 * detected; jsdom can't compute layout.)
 */
export function filterTabbable<T extends FocusCandidate>(elements: readonly T[]): T[] {
  return elements.filter((el) => el.tabIndex >= 0 && !el.closest("[hidden],[inert]"));
}

/**
 * Focus trap decision for a Tab key press inside a container.
 *
 * Returns the element that should receive focus instead of the browser's
 * default (the caller then calls preventDefault and focuses it), or `null`
 * to let Tab move normally inside the container.
 *
 * @param tabbables tabbable elements in DOM order
 * @param active    the currently focused element
 * @param fallback  focused when there is nothing tabbable (usually the container)
 */
export function getFocusTrapTarget<T>(
  tabbables: readonly T[],
  active: unknown,
  shiftKey: boolean,
  fallback: T,
): T | null {
  const first = tabbables[0];
  const last = tabbables[tabbables.length - 1];
  if (first === undefined || last === undefined) return fallback;
  const index = tabbables.indexOf(active as T);
  // Focus is on the container itself or escaped somehow: wrap into the list.
  if (index === -1) return shiftKey ? last : first;
  if (shiftKey && index === 0) return last;
  if (!shiftKey && index === tabbables.length - 1) return first;
  return null;
}

export interface InitialFocusOptions<T> {
  /** An element the app asked for explicitly. Wins over everything. */
  explicit?: T | null;
  /** An element marked with `data-autofocus` or `autofocus`. */
  autofocus?: T | null;
  /** Tabbable elements in DOM order. */
  tabbables: readonly T[];
  /** Skipped when looking for the first tabbable (e.g. the dialog's own close button). */
  avoid?: T | null;
  /** Used when nothing else fits (usually the container with tabindex="-1"). */
  fallback: T;
}

/** Picks where focus goes when a dialog-like container opens. */
export function getInitialFocusTarget<T>(options: InitialFocusOptions<T>): T {
  const { explicit, autofocus, tabbables, avoid, fallback } = options;
  return explicit ?? autofocus ?? tabbables.find((el) => el !== avoid) ?? tabbables[0] ?? fallback;
}
