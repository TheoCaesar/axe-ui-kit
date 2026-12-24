import { describe, expect, it, vi } from "vitest";
import { createScroller, getScrollProgress, type ScrollBox } from "./scroll";
import { readStorage, writeStorage } from "./storage";
import { watchVisible } from "./visible";

describe("getScrollProgress", () => {
  it("goes from 0 to 1, and is 1 when everything fits", () => {
    expect(getScrollProgress({ scrollTop: 50, scrollHeight: 300, clientHeight: 100 })).toBe(0.25);
    expect(getScrollProgress({ scrollTop: 900, scrollHeight: 300, clientHeight: 100 })).toBe(1);
    expect(getScrollProgress({ scrollTop: 0, scrollHeight: 100, clientHeight: 100 })).toBe(1);
  });
});

describe("createScroller", () => {
  it("watches the box and cleans up", () => {
    const listeners = new Map<string, () => void>();
    const box = {
      scrollTop: 0,
      addEventListener: (type: string, fn: () => void) => void listeners.set(type, fn),
      removeEventListener: (type: string) => void listeners.delete(type),
      getBoundingClientRect: () => ({ top: 20, bottom: 0, height: 0 }),
    } as unknown as ScrollBox;
    const scroller = createScroller({} as never, box);
    const seen = vi.fn();
    const stop = scroller.watch(seen);
    listeners.get("scroll")!();
    listeners.get("scroll")!();
    expect(seen).toHaveBeenCalledTimes(3);
    scroller.scrollTo(40);
    expect([box.scrollTop, scroller.getTop()]).toEqual([40, 20]);
    stop();
    expect(listeners.size).toBe(0);
  });
});

describe("without a browser", () => {
  it("storage does nothing, and what waits to be seen is shown", () => {
    expect(() => writeStorage("a", "b")).not.toThrow();
    expect(readStorage(null)).toBeNull();
    const onVisible = vi.fn();
    watchVisible({}, { onVisible });
    expect(onVisible).toHaveBeenCalledOnce();
  });
});
