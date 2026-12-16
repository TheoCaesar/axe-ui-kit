import { describe, expect, it } from "vitest";
import { getScrollLockCount, lockScroll } from "./scroll-lock";

describe("lockScroll", () => {
  it("locks once, compensates the scrollbar and restores after the last unlock", () => {
    const body = { style: { overflow: "auto", paddingRight: "" } };
    const unlockOuter = lockScroll(body, 15);
    expect(body.style).toEqual({ overflow: "hidden", paddingRight: "15px" });

    const unlockInner = lockScroll(body, 15); // a nested dialog
    expect(getScrollLockCount()).toBe(2);
    unlockInner();
    unlockInner(); // calling twice is harmless
    expect(body.style.overflow).toBe("hidden");

    unlockOuter();
    expect(body.style).toEqual({ overflow: "auto", paddingRight: "" });
    expect(getScrollLockCount()).toBe(0);
  });

  it("adds to existing padding", () => {
    const body = { style: { overflow: "", paddingRight: "8px" } };
    const unlock = lockScroll(body, 10);
    expect(body.style.paddingRight).toBe("calc(8px + 10px)");
    unlock();
    expect(body.style.paddingRight).toBe("8px");
  });
});
