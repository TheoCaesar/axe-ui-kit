import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Carousel: a strip of slides that you scroll through.
 *
 * Anatomy:
 *
 *   section.nexa-carousel                 aria-roledescription="carousel"
 *     button.nexa-carousel__play          with `autoplay`; first, so it is easy to reach
 *     button.nexa-carousel__arrow (×2)
 *     div.nexa-carousel__viewport         scrolls, with CSS scroll snapping
 *       div.nexa-carousel__slide          role="group", aria-roledescription="slide"
 *     div.nexa-carousel__indicators       dots, or "2 / 5"
 *
 * The browser does the scrolling, so touch, trackpads and momentum just work.
 * A "stop" is a place where scrolling comes to rest. With three slides in view
 * and five in total there are three stops, not five.
 * https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
 */

export const CAROUSEL_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const CAROUSEL_EFFECTS = ["slide", "fade"] as const;
export const CAROUSEL_ARROWS = ["inside", "outside", "none"] as const;
export const CAROUSEL_INDICATORS = ["dots", "numbers", "none"] as const;
export const CAROUSEL_ALIGNMENTS = ["start", "center"] as const;
export const CAROUSEL_STEPS = ["slide", "view"] as const;

export type CarouselOrientation = (typeof CAROUSEL_ORIENTATIONS)[number];
/** "fade" shows one slide at a time, on the same spot. */
export type CarouselEffect = (typeof CAROUSEL_EFFECTS)[number];
export type CarouselArrows = (typeof CAROUSEL_ARROWS)[number];
export type CarouselIndicators = (typeof CAROUSEL_INDICATORS)[number];
export type CarouselAlignment = (typeof CAROUSEL_ALIGNMENTS)[number];
/** How far the arrows go: one slide, or everything in view. */
export type CarouselStep = (typeof CAROUSEL_STEPS)[number];

export interface CarouselOptions {
  orientation?: CarouselOrientation;
  effect?: CarouselEffect;
  arrows?: CarouselArrows;
  indicators?: CarouselIndicators;
  align?: CarouselAlignment;
  step?: CarouselStep;
  /** How many slides are in view. 1.2 shows a bit of the next one. */
  slidesPerView?: number;
  /** After the last slide comes the first. */
  loop?: boolean;
  /** Drag with the mouse. Fingers always can. */
  mouseDrag?: boolean;
  /** How long going to another slide takes, in ms. */
  speed?: number;
}

export const CAROUSEL_DEFAULTS: Required<CarouselOptions> = {
  orientation: "horizontal",
  effect: "slide",
  arrows: "inside",
  indicators: "dots",
  align: "start",
  step: "slide",
  slidesPerView: 1,
  loop: false,
  mouseDrag: true,
  speed: 400,
};
/** With `autoplay`: the time between two moves, in ms. */
export const CAROUSEL_INTERVAL = 5000;

export const CAROUSEL_CLASS = "nexa-carousel";
export const CAROUSEL_PREVIOUS_ICON_PATH = "m15 18-6-6 6-6";
export const CAROUSEL_NEXT_ICON_PATH = "m9 18 6-6-6-6";
export const CAROUSEL_PLAY_ICON_PATH = "M7 4v16l13-8z";
export const CAROUSEL_PAUSE_ICON_PATH = "M8 5v14M16 5v14";

export interface CarouselLabels {
  previous: string;
  next: string;
  play: string;
  pause: string;
  /** Names a slide without a name of its own. */
  slide: (position: number, total: number) => string;
  /** Names a dot. */
  goTo: (position: number) => string;
  /** What the kinds of element are called. */
  carousel: string;
  slideRole: string;
}
export const CAROUSEL_LABELS: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  play: "Start moving",
  pause: "Stop moving",
  slide: (position, total) => `${position} of ${total}`,
  goTo: (position) => `Go to slide ${position}`,
  carousel: "carousel",
  slideRole: "slide",
};

export function resolveCarouselOptions(options: CarouselOptions = {}): Required<CarouselOptions> {
  return resolveOptions(CAROUSEL_DEFAULTS, options);
}

export function getCarouselClassName(options: CarouselOptions = {}): string {
  const o = resolveCarouselOptions(options);
  return cx(
    CAROUSEL_CLASS,
    `${CAROUSEL_CLASS}--${o.orientation}`,
    `${CAROUSEL_CLASS}--${o.effect}`,
    `${CAROUSEL_CLASS}--arrows-${o.arrows}`,
    `${CAROUSEL_CLASS}--align-${o.align}`,
    o.mouseDrag && `${CAROUSEL_CLASS}--draggable`,
  );
}

/** Where a step ends: another stop, or the same one at an end without `loop`. */
export function getCarouselTarget(index: number, move: number, stops: number, loop = false): number {
  if (stops <= 0) return 0;
  const next = index + move;
  if (next >= 0 && next < stops) return next;
  if (!loop) return next < 0 ? 0 : stops - 1;
  // A big step first stops at the end, and only then goes round.
  if (next < 0) return index === 0 ? stops - 1 : 0;
  return index === stops - 1 ? 0 : stops - 1;
}

/** The arrow keys, Home and End: a step or an end. */
export function getCarouselKeyMove(
  key: string,
  orientation: CarouselOrientation = "horizontal",
  rtl = false,
): -1 | 1 | "first" | "last" | null {
  if (key === Keys.Home) return "first";
  if (key === Keys.End) return "last";
  if (orientation === "vertical") {
    if (key === Keys.ArrowUp) return -1;
    return key === Keys.ArrowDown ? 1 : null;
  }
  if (key === Keys.ArrowLeft) return rtl ? 1 : -1;
  if (key === Keys.ArrowRight) return rtl ? -1 : 1;
  return null;
}

/** The places where scrolling comes to rest, from the start of every slide. */
export function getCarouselStops(starts: readonly number[], maxScroll: number): number[] {
  const stops: number[] = [];
  for (const start of starts) {
    const stop = Math.max(0, Math.min(Math.round(start), Math.round(maxScroll)));
    // A pixel of difference is rounding, not another place.
    if (stops.length === 0 || stop - stops[stops.length - 1]! > 1) stops.push(stop);
  }
  return stops;
}

export function getNearestStop(stops: readonly number[], offset: number): number {
  let best = 0;
  stops.forEach((stop, index) => {
    if (Math.abs(stop - offset) < Math.abs(stops[best]! - offset)) best = index;
  });
  return best;
}

/* ---------- Behaviour ---------- */

interface Rect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface CarouselSlideElement {
  getBoundingClientRect(): Rect;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  toggleAttribute(name: string, on: boolean): void;
}

/** The scrolling element (a real HTMLElement fits). Its children are the slides. */
export interface CarouselViewport extends EventSource, CarouselSlideElement {
  readonly children: ArrayLike<unknown>;
  readonly clientWidth: number;
  readonly clientHeight: number;
  readonly scrollWidth: number;
  readonly scrollHeight: number;
  scrollLeft: number;
  scrollTop: number;
  scrollTo?(options: { left?: number; top?: number; behavior?: "smooth" | "instant" }): void;
}

export interface CarouselState {
  /** The stop we are at. */
  index: number;
  /** How many stops there are. */
  stops: number;
  /** Slides in total. */
  slides: number;
  /** Name of the slide we are at, for screen readers. */
  label: string;
}

export interface AttachCarouselOptions {
  getOptions: () => CarouselOptions;
  getLabels: () => CarouselLabels;
  /** Scrolled to another stop, or the number of stops changed. */
  onChange: (state: CarouselState) => void;
  isRtl: () => boolean;
  /** People who don't want movement on their screen. */
  prefersReducedMotion: () => boolean;
}

export interface AttachedCarousel {
  goTo: (index: number, smooth?: boolean) => void;
  /** One step back (-1) or on (1). */
  step: (direction: -1 | 1) => void;
  /** Measures again. Call after a change of options. */
  update: () => void;
  /** Calls `onChange` with how things are now. */
  refresh: () => void;
  detach: () => void;
}

declare const ResizeObserver:
  (new (callback: () => void) => { observe(target: unknown): void; disconnect(): void }) | undefined;
declare const MutationObserver: new (callback: () => void) => {
  observe(node: unknown, options: { childList: boolean }): void;
  disconnect(): void;
};
declare const requestAnimationFrame: ((callback: (time: number) => void) => number) | undefined;
declare const cancelAnimationFrame: (id: number) => void;

/** A press that moves less than this is a click. */
const DRAG_START = 5;
/** Scrolling is over when nothing happened for this long, in ms. */
const SETTLE = 120;

export function attachCarousel(viewport: CarouselViewport, options: AttachCarouselOptions): AttachedCarousel {
  const read = () => resolveCarouselOptions(options.getOptions());
  const getSlides = () => Array.from(viewport.children) as CarouselSlideElement[];
  let stops: number[] = [0];
  let index = 0;
  /** Where a click on an arrow is taking us. Until then the stops on the way don't count. */
  let target: number | null = null;
  let settle: ReturnType<typeof setTimeout> | undefined;
  let last = "";

  const isVertical = () => read().orientation === "vertical";
  const isFade = () => read().effect === "fade";
  const getOffset = () => Math.abs(isVertical() ? viewport.scrollTop : viewport.scrollLeft);
  const setOffset = (offset: number) => {
    const place = isVertical() ? { top: offset } : { left: options.isRtl() ? -offset : offset };
    // "instant", because the CSS may ask for smooth scrolling. Not in jsdom.
    viewport.scrollTo?.({ ...place, behavior: "instant" });
  };

  /** The browser's own smooth scrolling has no setting for how long it takes, so this moves it frame by frame. */
  let frame: number | null = null;
  const stopGlide = () => {
    if (frame === null) return;
    cancelAnimationFrame(frame);
    frame = null;
    target = null;
    viewport.toggleAttribute("data-moving", false);
  };
  const glide = (to: number) => {
    const from = getOffset();
    const { speed } = read();
    let start: number | null = null;
    // Snapping would pull it to a slide at every frame.
    viewport.toggleAttribute("data-moving", true);
    const tick = (time: number) => {
      start ??= time;
      const part = Math.min(1, (time - start) / speed);
      setOffset(from + (to - from) * easeInOut(part));
      if (part < 1) {
        frame = requestAnimationFrame!(tick);
        return;
      }
      stopGlide();
      onSettle();
    };
    frame = requestAnimationFrame!(tick);
  };

  const report = () => {
    const slides = getSlides();
    const { align } = read();
    const labels = options.getLabels();
    let label = "";
    slides.forEach((slide, i) => {
      // Name a slide after its place, unless it has a name of its own.
      if (!slide.getAttribute("aria-label") || slide.getAttribute("data-named")) {
        slide.setAttribute("aria-label", labels.slide(i + 1, slides.length));
        slide.setAttribute("data-named", "auto");
      }
      const active = isFade() ? i === index : i === (align === "center" ? centerSlide() : index);
      slide.setAttribute("aria-roledescription", labels.slideRole);
      if (active) label = slide.getAttribute("aria-label") ?? "";
      slide.toggleAttribute("data-active", active);
      // What you can't see should not be reachable with Tab either.
      slide.toggleAttribute("inert", isFade() && !active);
    });
    const state = { index, stops: stops.length, slides: slides.length, label };
    const key = Object.values(state).join();
    if (key === last) return;
    last = key;
    options.onChange(state);
  };

  let starts: number[] = [];
  const centerSlide = () => {
    // Several slides can share the first or last stop; the one in the middle is that of the raw place.
    const exact = starts.findIndex((start) => Math.abs(start - stops[index]!) <= 1);
    return exact === -1 ? (index === 0 ? 0 : starts.length - 1) : exact;
  };

  /** In a closed tab or dialog there is nothing to measure. It waits until it shows. */
  const isHidden = () => !isFade() && viewport.clientWidth === 0;
  /** Where to go once it shows. */
  let pending: number | null = null;

  const measure = () => {
    const slides = getSlides();
    if (isFade()) {
      stops = slides.length > 0 ? slides.map((_, i) => i) : [0];
      index = Math.min(index, stops.length - 1);
      return;
    }
    const box = viewport.getBoundingClientRect();
    const vertical = isVertical();
    const size = vertical ? viewport.clientHeight : viewport.clientWidth;
    const offset = getOffset();
    starts = slides.map((slide) => {
      const rect = slide.getBoundingClientRect();
      const from = vertical
        ? rect.top - box.top
        : options.isRtl()
          ? box.right - rect.right
          : rect.left - box.left;
      const space = read().align === "center" ? (size - (vertical ? rect.height : rect.width)) / 2 : 0;
      return from + offset - space;
    });
    const total = vertical ? viewport.scrollHeight : viewport.scrollWidth;
    stops = getCarouselStops(starts, total - size);
    if (stops.length === 0) stops = [0];
    index = Math.min(index, stops.length - 1);
  };

  const update = () => {
    if (isHidden()) return;
    if (pending !== null) {
      goTo(pending, false);
      return;
    }
    const before = index;
    measure();
    // Stay at the same slide when the size changes.
    if (!isFade() && target === null && !dragging && Math.abs(getOffset() - stops[index]!) > 1 && before > 0)
      setOffset(stops[index]!);
    report();
  };

  const goTo = (to: number, smooth = true) => {
    pending = isHidden() ? to : null;
    if (pending !== null) return;
    stopGlide();
    measure();
    const next = Math.max(0, Math.min(stops.length - 1, to));
    const move =
      smooth &&
      read().speed > 0 &&
      !options.prefersReducedMotion() &&
      typeof requestAnimationFrame !== "undefined";
    if (!isFade()) {
      if (Math.abs(getOffset() - stops[next]!) > 1) {
        target = move ? next : null;
        clearTimeout(settle);
        if (move) glide(stops[next]!);
        else {
          setOffset(stops[next]!);
          settle = setTimeout(onSettle, SETTLE);
        }
      }
    }
    index = next;
    report();
  };

  const step = (direction: -1 | 1) => {
    const { step: size, loop } = read();
    let by = 1;
    if (size === "view" && !isFade()) {
      const view = isVertical() ? viewport.clientHeight : viewport.clientWidth;
      // As many stops as fit in what is in view. The gap after the last slide may stick out.
      const slack = ((stops[1] ?? 0) - stops[0]!) / 2;
      by = stops.filter((s) => {
        const distance = (s - stops[index]!) * direction;
        return distance > 0 && distance <= view + slack;
      }).length;
      by = Math.max(1, by);
    }
    goTo(getCarouselTarget(index, direction * by, stops.length, loop));
  };

  function onSettle() {
    target = null;
    if (isFade() || isHidden()) return;
    index = getNearestStop(stops, getOffset());
    report();
  }
  const onScroll = () => {
    if (isFade() || isHidden() || frame !== null) return;
    clearTimeout(settle);
    settle = setTimeout(onSettle, SETTLE);
    const nearest = getNearestStop(stops, getOffset());
    if (nearest === index) return;
    index = nearest;
    report();
  };

  const onKeyDown = (event: {
    readonly key: string;
    readonly target: unknown;
    readonly ctrlKey: boolean;
    readonly altKey: boolean;
    readonly metaKey: boolean;
    preventDefault(): void;
  }) => {
    // Only when the strip itself has focus: a field in a slide needs its own arrow keys.
    if (event.target !== viewport || event.ctrlKey || event.altKey || event.metaKey) return;
    const move = getCarouselKeyMove(event.key, read().orientation, options.isRtl());
    if (move === null) return;
    event.preventDefault();
    if (move === "first") goTo(0);
    else if (move === "last") goTo(stops.length - 1);
    else step(move);
  };

  /* Dragging with the mouse */
  let dragging: { id: number; from: number; offset: number; moved: boolean; time: number } | null = null;
  interface PointerLike {
    readonly pointerId: number;
    readonly pointerType: string;
    readonly button: number;
    readonly clientX: number;
    readonly clientY: number;
    readonly target: unknown;
  }
  const place = (event: PointerLike) => (isVertical() ? event.clientY : event.clientX);
  const onDown = (event: PointerLike) => {
    // Whoever takes hold of it wins from a move that is still going on.
    stopGlide();
    // A finger scrolls by itself, but a fade has nothing to scroll.
    if (event.button !== 0 || (event.pointerType === "touch" ? !isFade() : !read().mouseDrag)) return;
    const inField = (event.target as { closest?(selector: string): unknown } | null)?.closest?.(
      "input, textarea, select, [contenteditable], [data-no-drag]",
    );
    if (inField) return;
    dragging = {
      id: event.pointerId,
      from: place(event),
      offset: getOffset(),
      moved: false,
      time: Date.now(),
    };
  };
  const onMove = (event: PointerLike) => {
    if (dragging?.id !== event.pointerId) return;
    const moved = (place(event) - dragging.from) * (!isVertical() && options.isRtl() ? -1 : 1);
    if (!dragging.moved) {
      if (Math.abs(moved) < DRAG_START) return;
      dragging.moved = true;
      viewport.toggleAttribute("data-dragging", true);
      (viewport as { setPointerCapture?(id: number): void }).setPointerCapture?.(event.pointerId);
    }
    if (!isFade()) setOffset(Math.max(0, dragging.offset - moved));
  };
  const onUp = (event: PointerLike) => {
    if (dragging?.id !== event.pointerId) return;
    const drag = dragging;
    dragging = null;
    if (!drag.moved) return;
    const moved = (place(event) - drag.from) * (!isVertical() && options.isRtl() ? -1 : 1);
    // The browser still sends a click, which would open a link.
    const swallow = (click: { stopPropagation(): void; preventDefault(): void }) => {
      click.stopPropagation();
      click.preventDefault();
    };
    viewport.addEventListener("click", swallow, true);
    setTimeout(() => viewport.removeEventListener("click", swallow, true));
    const start = isFade() ? index : getNearestStop(stops, drag.offset);
    const nearest = isFade() ? index : getNearestStop(stops, getOffset());
    // A quick flick or a fade goes one on, however short it was.
    const flick = isFade() ? Math.abs(moved) > 40 : Date.now() - drag.time < 300 && Math.abs(moved) > 20;
    goTo(
      nearest === start && flick
        ? getCarouselTarget(start, moved < 0 ? 1 : -1, stops.length, isFade() && read().loop)
        : nearest,
    );
    // Snapping comes back after the glide, or the browser would jump.
    setTimeout(() => viewport.toggleAttribute("data-dragging", false), 400);
  };
  const onCancel = () => {
    dragging = null;
    viewport.toggleAttribute("data-dragging", false);
  };
  // The browser's own dragging of pictures and links gets in the way.
  const onDragStart = (event: { preventDefault(): void }) => {
    if (read().mouseDrag) event.preventDefault();
  };

  const listeners: Array<[string, Parameters<EventSource["addEventListener"]>[1]]> = [
    ["scroll", onScroll],
    ["keydown", onKeyDown],
    ["pointerdown", onDown],
    ["pointermove", onMove],
    ["pointerup", onUp],
    ["pointercancel", onCancel],
    ["dragstart", onDragStart],
    ["wheel", stopGlide],
  ];
  for (const [type, listener] of listeners) viewport.addEventListener(type, listener);
  // Not in jsdom, and not on the server.
  const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
  sizes?.observe(viewport);
  const children = new MutationObserver(update);
  children.observe(viewport, { childList: true });
  update();

  return {
    goTo,
    step,
    update,
    refresh: () => {
      if (isHidden()) return;
      last = "";
      report();
    },
    detach: () => {
      clearTimeout(settle);
      stopGlide();
      sizes?.disconnect();
      children.disconnect();
      for (const [type, listener] of listeners) viewport.removeEventListener(type, listener);
    },
  };
}

/** `document`, to stop in a tab you don't look at. */
export interface CarouselDocument extends EventSource {
  readonly hidden: boolean;
}

/**
 * Calls `next` every `delay` ms. Waits while the mouse is on the carousel,
 * while something in it has focus, and in a tab that isn't in view.
 * Returns the cleanup.
 */
export function attachCarouselAutoplay(
  root: EventSource,
  doc: CarouselDocument,
  delay: number,
  next: () => void,
): () => void {
  let hovered = false;
  let focused = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  const restart = () => {
    clearInterval(timer);
    timer = hovered || focused || doc.hidden ? undefined : setInterval(next, delay);
  };
  const listen: Array<[string, Parameters<EventSource["addEventListener"]>[1]]> = [
    [
      "pointerenter",
      (event) => {
        // A finger never leaves, so it would wait forever.
        hovered = event.pointerType !== "touch";
        restart();
      },
    ],
    ["pointerleave", () => ((hovered = false), restart())],
    ["focusin", (event) => ((focused = isKeyboardFocus(event.target)), restart())],
    ["focusout", () => ((focused = false), restart())],
    // A finger on the slides: start counting again.
    ["pointerup", restart],
  ];
  for (const [type, listener] of listen) root.addEventListener(type, listener);
  doc.addEventListener("visibilitychange", restart);
  restart();
  return () => {
    clearInterval(timer);
    for (const [type, listener] of listen) root.removeEventListener(type, listener);
    doc.removeEventListener("visibilitychange", restart);
  };
}

/** Slow, fast, slow. */
function easeInOut(part: number): number {
  return part < 0.5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2;
}

/** After a click on "Start moving" the focus is on that button; it should move all the same. */
function isKeyboardFocus(target: { matches?(selector: string): boolean }): boolean {
  try {
    return target.matches?.(":focus-visible") ?? true;
  } catch {
    return true;
  }
}
