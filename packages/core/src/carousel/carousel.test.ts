import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CAROUSEL_LABELS,
  attachCarousel,
  attachCarouselAutoplay,
  getCarouselClassName,
  getCarouselKeyMove,
  getCarouselStops,
  getCarouselTarget,
  getNearestStop,
  type CarouselViewport,
} from "./carousel";

describe("places to stop", () => {
  it("counts the end once when several slides are in view", () => {
    expect(getCarouselStops([0, 100, 200, 300, 400], 200)).toEqual([0, 100, 200]);
    expect(getCarouselStops([0, 100.4, 200.8], 201)).toEqual([0, 100, 201]);
    expect(getCarouselStops([-50, 50, 150], 100)).toEqual([0, 50, 100]);
    expect(getCarouselStops([0, 100], 0)).toEqual([0]);
  });
  it("finds the nearest", () => {
    expect(getNearestStop([0, 100, 200], 140)).toBe(1);
    expect(getNearestStop([0, 100, 200], 999)).toBe(2);
  });
  it("stays at the ends, or goes round", () => {
    expect(getCarouselTarget(2, 1, 3)).toBe(2);
    expect(getCarouselTarget(2, 1, 3, true)).toBe(0);
    expect(getCarouselTarget(0, -1, 3, true)).toBe(2);
    // A big step first shows the last ones.
    expect(getCarouselTarget(3, 3, 6, true)).toBe(5);
    expect(getCarouselTarget(2, -3, 6, true)).toBe(0);
    expect(getCarouselTarget(0, 1, 0)).toBe(0);
  });
});

it("knows the keys of its direction", () => {
  expect(getCarouselKeyMove("ArrowRight")).toBe(1);
  expect(getCarouselKeyMove("ArrowRight", "horizontal", true)).toBe(-1);
  expect(getCarouselKeyMove("ArrowRight", "vertical")).toBeNull();
  expect(getCarouselKeyMove("ArrowDown", "vertical")).toBe(1);
  expect(getCarouselKeyMove("End")).toBe("last");
  expect(getCarouselClassName({ effect: "fade" })).toContain("nexa-carousel--fade");
});

describe("autoplay", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("waits under the mouse, with focus, and in a hidden tab", () => {
    const root = new EventTarget();
    const doc = Object.assign(new EventTarget(), { hidden: false });
    const next = vi.fn();
    const stop = attachCarouselAutoplay(root, doc, 1000, next);
    vi.advanceTimersByTime(2000);
    expect(next).toHaveBeenCalledTimes(2);
    root.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(3000);
    expect(next).toHaveBeenCalledTimes(2);
    root.dispatchEvent(new Event("pointerleave"));
    root.dispatchEvent(new Event("focusin"));
    vi.advanceTimersByTime(3000);
    expect(next).toHaveBeenCalledTimes(2);
    root.dispatchEvent(new Event("focusout"));
    vi.advanceTimersByTime(1000);
    expect(next).toHaveBeenCalledTimes(3);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(3000);
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    stop();
    vi.advanceTimersByTime(3000);
    expect(next).toHaveBeenCalledTimes(3);
  });
});

/** Three slides next to each other, as wide as `size.width`. */
function fakeViewport(size: { width: number }) {
  vi.stubGlobal(
    "MutationObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const rect = (left: number) => ({
    left,
    right: left + size.width,
    top: 0,
    width: size.width,
    height: 10,
  });
  const attributes = () => ({ getAttribute: () => null, setAttribute() {}, toggleAttribute() {} });
  const viewport = Object.assign(new EventTarget(), attributes(), {
    scrollLeft: 0,
    scrollTop: 0,
    clientHeight: 10,
    scrollHeight: 10,
    getBoundingClientRect: () => rect(0),
    scrollTo: ({ left = 0 }) => void (viewport.scrollLeft = left),
    children: [0, 1, 2].map((i) => ({
      ...attributes(),
      getBoundingClientRect: () => rect(i * size.width - viewport.scrollLeft),
    })),
  }) as unknown as CarouselViewport;
  Object.defineProperties(viewport, {
    clientWidth: { get: () => size.width },
    scrollWidth: { get: () => size.width * 3 },
  });
  return viewport;
}

it("takes as long as `speed` says, and stops when someone scrolls", () => {
  const viewport = fakeViewport({ width: 100 });
  let frame: ((time: number) => void) | null = null;
  vi.stubGlobal("requestAnimationFrame", (callback: (time: number) => void) => ((frame = callback), 1));
  vi.stubGlobal("cancelAnimationFrame", () => (frame = null));
  const at = (time: number) => {
    frame?.(time);
    return viewport.scrollLeft;
  };
  const carousel = attachCarousel(viewport, {
    getOptions: () => ({ speed: 1000 }),
    getLabels: () => CAROUSEL_LABELS,
    isRtl: () => false,
    prefersReducedMotion: () => false,
    onChange: () => {},
  });
  carousel.goTo(1);
  expect([0, 250, 500, 1000].map(at)).toEqual([0, 12.5, 50, 100]);
  expect(frame).toBeNull();
  carousel.goTo(2);
  at(2000);
  at(2500);
  (viewport as unknown as EventTarget).dispatchEvent(new Event("wheel"));
  expect(frame).toBeNull();
  expect(viewport.scrollLeft).toBe(150);
  carousel.detach();
  vi.unstubAllGlobals();
});

it("goes to its place once it shows, when it starts in a closed tab", () => {
  const size = { width: 0 };
  const viewport = fakeViewport(size);
  const onChange = vi.fn();
  const carousel = attachCarousel(viewport, {
    getOptions: () => ({}),
    getLabels: () => CAROUSEL_LABELS,
    isRtl: () => false,
    prefersReducedMotion: () => true,
    onChange,
  });
  carousel.goTo(1, false);
  expect(onChange).not.toHaveBeenCalled();
  size.width = 100;
  carousel.update();
  expect(viewport.scrollLeft).toBe(100);
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ index: 1, stops: 3 }));
  // Another width, the same slide.
  size.width = 50;
  carousel.update();
  expect(viewport.scrollLeft).toBe(50);
  carousel.detach();
  vi.unstubAllGlobals();
});
