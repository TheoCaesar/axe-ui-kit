import { describe, expect, it } from "vitest";
import {
  canStartDrawerSwipe,
  getDrawerClassName,
  getDrawerOverlayClassName,
  getDrawerSide,
  getDrawerSwipeDirection,
  resolveDrawerOptions,
} from "./drawer";

describe("drawer", () => {
  it("resolves start and end by reading direction", () => {
    expect(getDrawerSide("start")).toBe("left");
    expect(getDrawerSide("start", "rtl")).toBe("right");
    expect(getDrawerSide("end", "")).toBe("right");
    expect(getDrawerSide("left", "rtl")).toBe("left");
    expect(getDrawerSwipeDirection("bottom")).toBe("down");
  });
  it("adds its classes to the dialog's", () => {
    expect(getDrawerClassName({ placement: "bottom", size: "lg" })).toBe(
      "nexa-dialog nexa-dialog--md nexa-drawer nexa-drawer--bottom nexa-drawer--lg",
    );
    const overlay = getDrawerOverlayClassName({ modal: false }).split(" ");
    expect(overlay).toContain("nexa-drawer-overlay--right");
    expect(overlay).toContain("nexa-dialog-overlay--modeless");
  });
  it("shows the handle on swipeable bottom drawers unless told otherwise", () => {
    expect(resolveDrawerOptions({ placement: "bottom" }).showHandle).toBe(true);
    expect(resolveDrawerOptions({ placement: "bottom", swipeToClose: false }).showHandle).toBe(false);
    expect(resolveDrawerOptions({ showHandle: true }).showHandle).toBe(true);
  });
  it("starts swipes by touch on side drawers, and anywhere from the handle", () => {
    const on = (match: string) => ({ closest: (s: string) => (match && s.includes(match) ? {} : null) });
    expect(canStartDrawerSwipe({}, { pointerType: "touch", target: on("") })).toBe(true);
    expect(canStartDrawerSwipe({}, { pointerType: "mouse", target: on("") })).toBe(false);
    expect(canStartDrawerSwipe({}, { pointerType: "touch", target: on("input") })).toBe(false);
    const bottom = { placement: "bottom" } as const;
    expect(canStartDrawerSwipe(bottom, { pointerType: "touch", target: on("") })).toBe(false);
    expect(canStartDrawerSwipe(bottom, { pointerType: "mouse", target: on("handle") })).toBe(true);
    const off = { ...bottom, swipeToClose: false };
    expect(canStartDrawerSwipe(off, { pointerType: "touch", target: on("handle") })).toBe(false);
  });
});
