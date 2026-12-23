import type { EventSource } from "./events";
import { Keys } from "./keys";

/**
 * Roving focus: a group of buttons is one Tab stop, and the arrow keys move
 * inside it. https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
 *
 * It works on the elements themselves, so the buttons can be nested in any way.
 */

/** A button in the group (a real HTMLElement fits). */
export interface RovingItem {
  tabIndex: number;
  focus(): void;
  getAttribute(name: string): string | null;
  hasAttribute(name: string): boolean;
}

export interface RovingContainer extends EventSource {
  querySelectorAll(selector: string): ArrayLike<unknown>;
}

export interface RovingFocusOptions {
  /** Finds the buttons. */
  selector: string;
  /** The arrow keys that work. Read at every key press. */
  getOrientation?: () => "horizontal" | "vertical" | "both";
  getLoop?: () => boolean;
  isRtl?: () => boolean;
  /** The arrow keys moved focus to this button. */
  onMove?: (item: RovingItem) => void;
}

declare const MutationObserver: new (callback: () => void) => {
  observe(
    node: unknown,
    options: { childList?: boolean; subtree?: boolean; attributes?: boolean; attributeFilter?: string[] },
  ): void;
  disconnect(): void;
};

const isDisabled = (item: RovingItem) =>
  item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true";
const isOn = (item: RovingItem) =>
  ["aria-checked", "aria-pressed", "aria-selected"].some((name) => item.getAttribute(name) === "true");

/** Where an arrow key, Home or End goes: a step, an end, or null for other keys. */
export function getRovingMove(
  key: string,
  orientation: "horizontal" | "vertical" | "both" = "horizontal",
  rtl = false,
): -1 | 1 | "first" | "last" | null {
  if (key === Keys.Home) return "first";
  if (key === Keys.End) return "last";
  if (orientation !== "vertical") {
    if (key === Keys.ArrowRight) return rtl ? -1 : 1;
    if (key === Keys.ArrowLeft) return rtl ? 1 : -1;
  }
  if (orientation !== "horizontal") {
    if (key === Keys.ArrowDown) return 1;
    if (key === Keys.ArrowUp) return -1;
  }
  return null;
}

/** Makes a container one Tab stop with arrow keys inside. Returns the cleanup. */
export function attachRovingFocus(container: RovingContainer, options: RovingFocusOptions): () => void {
  const { selector, getOrientation, getLoop, isRtl, onMove } = options;
  const getItems = () => Array.from(container.querySelectorAll(selector)) as RovingItem[];
  /** The button that has or last had focus. */
  let last: RovingItem | null = null;

  const update = () => {
    const items = getItems();
    const enabled = items.filter((item) => !isDisabled(item));
    const stop =
      (last && enabled.includes(last) ? last : undefined) ?? enabled.find(isOn) ?? enabled[0] ?? null;
    for (const item of items) {
      const tabIndex = item === stop ? 0 : -1;
      if (item.tabIndex !== tabIndex) item.tabIndex = tabIndex;
    }
  };

  const onFocusIn = (event: { target: unknown }) => {
    if (!getItems().includes(event.target as RovingItem)) return;
    last = event.target as RovingItem;
    update();
  };
  const onFocusOut = (event: { relatedTarget: unknown }) => {
    if (getItems().includes(event.relatedTarget as RovingItem)) return;
    // Tabbing back in starts at the button that is on, not where focus happened to be.
    last = null;
    update();
  };
  const onKeyDown = (event: {
    key: string;
    target: unknown;
    defaultPrevented: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    metaKey: boolean;
    preventDefault(): void;
  }) => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
    const items = getItems().filter((item) => !isDisabled(item));
    const index = items.indexOf(event.target as RovingItem);
    const move = getRovingMove(event.key, getOrientation?.(), isRtl?.());
    if (index === -1 || move === null) return;
    event.preventDefault();
    let next = move === "first" ? 0 : move === "last" ? items.length - 1 : index + move;
    if (getLoop?.() ?? true) next = (next + items.length) % items.length;
    const target = items[next];
    if (!target || next === index) return;
    target.focus();
    onMove?.(target);
  };

  const observer = new MutationObserver(update);
  observer.observe(container, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["disabled", "aria-disabled", "aria-checked", "aria-pressed", "aria-selected"],
  });
  container.addEventListener("focusin", onFocusIn);
  container.addEventListener("focusout", onFocusOut);
  container.addEventListener("keydown", onKeyDown);
  update();
  return () => {
    observer.disconnect();
    container.removeEventListener("focusin", onFocusIn);
    container.removeEventListener("focusout", onFocusOut);
    container.removeEventListener("keydown", onKeyDown);
  };
}
