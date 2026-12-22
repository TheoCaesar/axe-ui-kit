import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LONG_PRESS_DELAY, LONG_PRESS_LINGER, createHoverIntent, resetHoverGroup } from "./hover-intent";

beforeEach(() => {
  vi.useFakeTimers();
  resetHoverGroup();
});
afterEach(() => void vi.useRealTimers());

function setup(grouped = false, disabled = false) {
  const state = { open: false };
  const intent = createHoverIntent({
    getOptions: () => ({ openDelay: 500, closeDelay: 100, disabled }),
    isOpen: () => state.open,
    setOpen: (open) => (state.open = open),
    grouped,
  });
  return { state, intent };
}

describe("createHoverIntent", () => {
  it("opens and closes after the delays; coming back in time cancels closing", () => {
    const { state, intent } = setup();
    intent.pointerEnter("mouse");
    vi.advanceTimersByTime(499);
    expect(state.open).toBe(false);
    vi.advanceTimersByTime(1);
    expect(state.open).toBe(true);
    intent.pointerLeave("mouse");
    vi.advanceTimersByTime(99);
    intent.pointerEnter("mouse");
    vi.advanceTimersByTime(1000);
    expect(state.open).toBe(true);
  });

  it("does not open when the pointer only passes by, or when disabled", () => {
    const { state, intent } = setup();
    intent.pointerEnter("mouse");
    intent.pointerLeave("mouse");
    vi.advanceTimersByTime(1000);
    expect(state.open).toBe(false);
    const off = setup(false, true);
    off.intent.focus();
    expect(off.state.open).toBe(false);
  });

  it("stays open while focused", () => {
    const { state, intent } = setup();
    intent.focus();
    intent.pointerLeave("mouse");
    vi.advanceTimersByTime(1000);
    expect(state.open).toBe(true);
    intent.blur();
    expect(state.open).toBe(false);
  });

  it("giving focus back to the trigger doesn't open it again", () => {
    const { state, intent } = setup();
    intent.focus();
    intent.close();
    intent.withoutFocus(() => intent.focus());
    expect(state.open).toBe(false);
    intent.focus();
    expect(state.open).toBe(true);
  });

  it("opens after a long press and lingers", () => {
    const { state, intent } = setup();
    intent.touchStart();
    vi.advanceTimersByTime(LONG_PRESS_DELAY);
    intent.touchEnd();
    expect(state.open).toBe(true);
    vi.advanceTimersByTime(LONG_PRESS_LINGER);
    expect(state.open).toBe(false);
  });

  it("in a group: one at a time, and the next one opens at once", () => {
    const [a, b] = [setup(true), setup(true)];
    a.intent.pointerEnter("mouse");
    vi.advanceTimersByTime(500);
    a.intent.pointerLeave("mouse");
    b.intent.pointerEnter("mouse");
    expect([a.state.open, b.state.open]).toEqual([false, true]);
    b.intent.close();
    vi.advanceTimersByTime(1000);
    a.intent.pointerEnter("mouse");
    expect(a.state.open).toBe(false);
  });
});
