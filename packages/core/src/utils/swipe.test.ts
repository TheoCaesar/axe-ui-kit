import { describe, expect, it } from "vitest";
import { getSwipeDistance, shouldDismissSwipe } from "./swipe";

describe("swipe", () => {
  it("measures only the dismissing direction", () => {
    expect(getSwipeDistance("right", 30, 5)).toBe(30);
    expect(getSwipeDistance("right", -30, 5)).toBe(0);
    expect(getSwipeDistance("up", 0, -12)).toBe(12);
  });
  it("dismisses after enough distance or a flick", () => {
    expect(shouldDismissSwipe(160, 400, 2000)).toBe(true);
    expect(shouldDismissSwipe(100, 400, 2000)).toBe(false);
    expect(shouldDismissSwipe(100, 400, 100)).toBe(true);
    expect(shouldDismissSwipe(5, 400, 1)).toBe(false);
    expect(shouldDismissSwipe(0, 0, 100)).toBe(false);
  });
});
