/** Anything with an inline style, e.g. `document.body`. */
export interface ScrollLockTarget {
  style: { overflow: string; paddingRight: string };
}

let lockCount = 0;
let saved: { target: ScrollLockTarget; overflow: string; paddingRight: string } | null = null;

/**
 * Stops the page behind a modal from scrolling by setting overflow: hidden.
 *
 * Reference counted, so nested dialogs work: the first lock saves the
 * original styles, the last unlock restores them. `scrollbarWidth` is added as
 * padding so the content doesn't jump sideways when the scrollbar disappears.
 *
 * Returns the unlock function (safe to call more than once).
 */
export function lockScroll(target: ScrollLockTarget, scrollbarWidth = 0): () => void {
  if (lockCount === 0) {
    saved = { target, overflow: target.style.overflow, paddingRight: target.style.paddingRight };
    target.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      target.style.paddingRight = saved.paddingRight
        ? `calc(${saved.paddingRight} + ${scrollbarWidth}px)`
        : `${scrollbarWidth}px`;
    }
  }
  lockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount -= 1;
    if (lockCount === 0 && saved) {
      saved.target.style.overflow = saved.overflow;
      saved.target.style.paddingRight = saved.paddingRight;
      saved = null;
    }
  };
}

/** Number of active locks (for tests and debugging). */
export function getScrollLockCount(): number {
  return lockCount;
}
