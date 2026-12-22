import { delay } from "./timer";

/**
 * Opening on hover and keyboard focus, for tooltips and hover popovers.
 *
 * Opening waits a moment, so sweeping the mouse over a toolbar doesn't flash
 * every tooltip. Closing waits too, so the pointer can cross the gap into the
 * content (WCAG 1.4.13 asks that hover content can itself be hovered).
 */
export interface HoverIntentOptions {
  /** Wait before opening on hover, in ms. Keyboard focus opens at once. */
  openDelay: number;
  /** Wait before closing after the pointer leaves, in ms. */
  closeDelay: number;
  disabled?: boolean;
}

export interface HoverIntentConfig {
  getOptions: () => HoverIntentOptions;
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  /**
   * Tooltips form a group: only one is open at a time, and right after one
   * closes the next opens without a delay (moving along a toolbar).
   */
  grouped?: boolean;
}

/** How long a finger must rest to open, and how long the content stays after lifting it. */
export const LONG_PRESS_DELAY = 500;
export const LONG_PRESS_LINGER = 1500;
/** The next tooltip opens at once within this time after the last one closed. */
export const HOVER_GROUP_WINDOW = 300;

let groupActive: (() => void) | null = null;
let groupClosedAt = -Infinity;

/** Forgets the shared tooltip state (for tests). */
export function resetHoverGroup(): void {
  groupActive = null;
  groupClosedAt = -Infinity;
}

export interface HoverIntent {
  pointerEnter(pointerType: string): void;
  pointerLeave(pointerType: string): void;
  focus(): void;
  blur(): void;
  /** Finger down on the trigger: opens after a long press. */
  touchStart(): void;
  touchEnd(): void;
  /** Close now and forget pending timers (Escape, a click on the trigger). */
  close(): void;
  /** Runs `action`, which moves focus back to the trigger, without that focus opening the content again. */
  withoutFocus(action: () => void): void;
  destroy(): void;
}

export function createHoverIntent(config: HoverIntentConfig): HoverIntent {
  const { getOptions, isOpen, setOpen, grouped = false } = config;
  let cancelTimer: (() => void) | null = null;
  let focused = false;
  let ignoreFocus = false;

  const cancel = () => {
    cancelTimer?.();
    cancelTimer = null;
  };
  const schedule = (action: () => void, ms: number) => {
    cancel();
    if (ms <= 0) action();
    else cancelTimer = delay(action, ms);
  };

  const closeNow = () => {
    cancel();
    if (grouped && groupActive === closeNow) {
      groupActive = null;
      groupClosedAt = Date.now();
    }
    if (isOpen()) setOpen(false);
  };
  const openNow = () => {
    cancel();
    if (getOptions().disabled) return;
    if (grouped && groupActive !== closeNow) {
      groupActive?.();
      groupActive = closeNow;
    }
    if (!isOpen()) setOpen(true);
  };

  return {
    pointerEnter(pointerType) {
      if (pointerType === "touch") return;
      if (isOpen()) {
        cancel();
        return;
      }
      const warm = grouped && (groupActive !== null || Date.now() - groupClosedAt < HOVER_GROUP_WINDOW);
      schedule(openNow, warm ? 0 : getOptions().openDelay);
    },
    pointerLeave(pointerType) {
      if (pointerType === "touch") return;
      // Content opened by keyboard focus stays until the focus leaves.
      if (focused && isOpen()) return;
      schedule(closeNow, isOpen() ? getOptions().closeDelay : 0);
    },
    focus() {
      if (ignoreFocus) return;
      focused = true;
      openNow();
    },
    blur() {
      focused = false;
      closeNow();
    },
    touchStart() {
      schedule(openNow, LONG_PRESS_DELAY);
    },
    touchEnd() {
      if (isOpen()) schedule(closeNow, LONG_PRESS_LINGER);
      else cancel();
    },
    close() {
      focused = false;
      closeNow();
    },
    withoutFocus(action) {
      ignoreFocus = true;
      try {
        action();
      } finally {
        ignoreFocus = false;
      }
    },
    destroy() {
      cancel();
      if (groupActive === closeNow) {
        groupActive = null;
        groupClosedAt = Date.now();
      }
    },
  };
}
