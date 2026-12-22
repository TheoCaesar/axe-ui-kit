import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TOAST_EXIT_DURATION,
  createToaster,
  getToastRole,
  getToastSwipeDirection,
  groupToastsByPlacement,
} from "./toast";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const titles = (t: ReturnType<typeof createToaster>) => t.getToasts().map((x) => x.title);

describe("createToaster", () => {
  it("shows a toast, closes it after its duration and says why", () => {
    const toaster = createToaster({ duration: 1000 });
    const onDismiss = vi.fn();
    toaster.success("Saved", { onDismiss });
    expect(toaster.getToasts()[0]).toMatchObject({ title: "Saved", status: "success", state: "open" });
    vi.advanceTimersByTime(1000);
    expect(toaster.getToasts()[0]?.state).toBe("closing");
    expect(onDismiss).toHaveBeenCalledExactlyOnceWith("timeout");
    vi.advanceTimersByTime(TOAST_EXIT_DURATION);
    expect(toaster.getToasts()).toEqual([]);
  });

  it("keeps the time left while paused, for every reason", () => {
    const toaster = createToaster({ duration: 1000 });
    toaster.info("A");
    vi.advanceTimersByTime(600);
    toaster.pause("hover");
    toaster.pause("focus");
    vi.advanceTimersByTime(5000);
    toaster.resume("hover");
    vi.advanceTimersByTime(5000);
    expect(toaster.isPaused()).toBe(true);
    toaster.resume("focus");
    vi.advanceTimersByTime(399);
    expect(toaster.getToasts()[0]?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(toaster.getToasts()[0]?.state).toBe("closing");
  });

  it("queues toasts over the maximum", () => {
    const toaster = createToaster({ max: 2, duration: Infinity });
    const first = toaster.info("1");
    toaster.info("2");
    toaster.info("3");
    toaster.info("top", { placement: "top-end" }); // other placements have their own room
    expect(titles(toaster)).toEqual(["1", "2", "top"]);
    toaster.dismiss(first);
    vi.advanceTimersByTime(TOAST_EXIT_DURATION);
    expect(titles(toaster)).toEqual(["2", "top", "3"]);
    toaster.dismissAll();
    vi.advanceTimersByTime(TOAST_EXIT_DURATION);
    expect(titles(toaster)).toEqual([]);
  });

  it("reuses an id instead of showing the same toast twice", () => {
    const toaster = createToaster();
    toaster.warning("Offline", { id: "net" });
    toaster.warning("Still offline", { id: "net" });
    expect(titles(toaster)).toEqual(["Still offline"]);
    expect(toaster.getToasts()[0]?.revision).toBe(1);
  });

  it("follows a promise", async () => {
    const toaster = createToaster({ duration: 1000 });
    const messages = {
      loading: "Saving",
      success: (n: number) => `Saved ${n}`,
      error: (e: unknown) => ({ title: "Failed", description: (e as Error).message }),
    };
    await toaster.promise(Promise.resolve(3), messages);
    await Promise.resolve();
    expect(toaster.getToasts()).toMatchObject([{ title: "Saved 3", status: "success", duration: 1000 }]);

    const failing = toaster.promise(Promise.reject<number>(new Error("No network")), messages);
    expect(toaster.getToasts()[1]).toMatchObject({ status: "loading", duration: Infinity });
    await expect(failing).rejects.toThrow("No network");
    await Promise.resolve();
    expect(toaster.getToasts()[1]).toMatchObject({ status: "danger", description: "No network" });
  });

  it("tells subscribers, with a new array only when something changed", () => {
    const toaster = createToaster();
    const listener = vi.fn();
    const unsubscribe = toaster.subscribe(listener);
    const before = toaster.getToasts();
    expect(toaster.getToasts()).toBe(before);
    toaster.info("A");
    expect(listener).toHaveBeenCalledOnce();
    expect(toaster.getToasts()).not.toBe(before);
    unsubscribe();
    toaster.info("B");
    expect(listener).toHaveBeenCalledOnce();
  });
});

describe("toast helpers", () => {
  it("interrupts only for problems", () => {
    expect(getToastRole("danger")).toBe("alert");
    expect(getToastRole("success")).toBeUndefined();
  });
  it("swipes to the nearest side", () => {
    expect(getToastSwipeDirection("bottom-end")).toBe("right");
    expect(getToastSwipeDirection("top-start")).toBe("left");
    expect(getToastSwipeDirection("top-start", "rtl")).toBe("right");
    expect(getToastSwipeDirection("bottom-center")).toBe("down");
  });
  it("groups by placement", () => {
    const toaster = createToaster();
    toaster.info("a");
    toaster.info("b", { placement: "top-start" });
    toaster.info("c");
    expect(groupToastsByPlacement(toaster.getToasts()).map((g) => [g.placement, g.toasts.length])).toEqual([
      ["top-start", 1],
      ["bottom-end", 2],
    ]);
  });
});
