import {
  CAROUSEL_INTERVAL,
  CAROUSEL_LABELS,
  CAROUSEL_NEXT_ICON_PATH,
  CAROUSEL_PAUSE_ICON_PATH,
  CAROUSEL_PLAY_ICON_PATH,
  CAROUSEL_PREVIOUS_ICON_PATH,
  attachCarousel,
  attachCarouselAutoplay,
  cx,
  getCarouselClassName,
  resolveCarouselOptions,
  type AttachedCarousel,
  type CarouselLabels,
  type CarouselOptions,
  type CarouselState,
} from "@nexa-ui/core";
import {
  Children,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useLatest } from "../utils/use-latest";

const REDUCED = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => window.matchMedia?.(REDUCED).matches ?? false;
const onReducedMotionChange = (listener: () => void) => {
  const query = window.matchMedia?.(REDUCED);
  query?.addEventListener("change", listener);
  return () => query?.removeEventListener("change", listener);
};

export interface CarouselProps extends CarouselOptions, HTMLAttributes<HTMLElement> {
  /** Where it stands, from 0 (controlled). Give it another number to go there. */
  index?: number;
  defaultIndex?: number;
  /** Someone went to another place, also by scrolling. */
  onIndexChange?: (index: number) => void;
  /** Moves by itself, and adds a pause button. */
  autoplay?: boolean;
  /** With `autoplay`: the time between two moves, in ms. */
  interval?: number;
  /** Space between the slides, such as "1rem" or a number of px. */
  gap?: number | string;
  /** Fixed width of a slide, instead of `slidesPerView`. */
  slideWidth?: number | string;
  /** Height of a vertical carousel. */
  height?: number | string;
  /** Your own content of a dot, such as a small picture. */
  renderDot?: (index: number) => ReactNode;
  /** Texts, for translation. */
  labels?: Partial<CarouselLabels>;
  /** `CarouselSlide`s. */
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

const toLength = (value: number | string | undefined) => (typeof value === "number" ? `${value}px` : value);

/**
 * A strip of slides that you scroll through. Name it with `aria-label`.
 *
 *   <Carousel aria-label="Photos" loop>
 *     <CarouselSlide><img src="…" alt="…" /></CarouselSlide>
 *     <CarouselSlide>…</CarouselSlide>
 *   </Carousel>
 */
export function Carousel({
  orientation,
  effect,
  arrows,
  indicators,
  align,
  step,
  slidesPerView,
  loop,
  mouseDrag,
  speed,
  index,
  defaultIndex = 0,
  onIndexChange,
  autoplay = false,
  interval = CAROUSEL_INTERVAL,
  gap,
  slideWidth,
  height,
  renderDot,
  labels,
  className,
  style,
  children,
  ref,
  ...rest
}: CarouselProps) {
  const options = resolveCarouselOptions({
    orientation,
    effect,
    arrows,
    indicators,
    align,
    step,
    slidesPerView,
    loop,
    mouseDrag,
    speed,
  });
  const texts = { ...CAROUSEL_LABELS, ...labels };
  const viewportId = `${useId()}-slides`;
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const api = useRef<AttachedCarousel>(null);

  const count = Children.toArray(children).length;
  const [state, setState] = useState<CarouselState>({
    index: index ?? defaultIndex,
    // A guess until it is measured.
    stops: options.effect === "fade" ? count : Math.max(1, count - Math.floor(options.slidesPerView) + 1),
    slides: count,
    label: "",
  });
  const [status, setStatus] = useState("");

  const reduced = useSyncExternalStore(onReducedMotionChange, prefersReducedMotion, () => false);
  /** null: nobody touched the button yet. */
  const [wanted, setWanted] = useState<boolean | null>(null);
  const playing = autoplay && (wanted ?? !reduced);
  // A move is over before the next one starts.
  const delay = Math.max(interval, options.speed);

  const latest = useLatest({ options, texts, start: index ?? defaultIndex, state, playing, onIndexChange });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let ready = false;
    let at = latest.current.start;
    const attached = attachCarousel(viewport, {
      getOptions: () => latest.current.options,
      getLabels: () => latest.current.texts,
      isRtl: () => getComputedStyle(viewport).direction === "rtl",
      prefersReducedMotion,
      onChange: (next) => {
        if (!ready) return;
        setState(next);
        if (next.index === at) return;
        at = next.index;
        // While it moves by itself, a screen reader shouldn't keep talking.
        if (!latest.current.playing) setStatus(next.label);
        latest.current.onIndexChange?.(next.index);
      },
    });
    api.current = attached;
    attached.goTo(at, false);
    ready = true;
    attached.refresh();
    return () => {
      attached.detach();
      api.current = null;
    };
  }, [latest]);

  useEffect(() => {
    if (index !== undefined && index !== latest.current.state.index) api.current?.goTo(index);
  }, [index, latest]);

  useEffect(() => {
    api.current?.update();
  }, [
    options.orientation,
    options.effect,
    options.align,
    options.arrows,
    options.slidesPerView,
    gap,
    slideWidth,
    height,
  ]);

  useEffect(() => {
    const root = rootRef.current;
    if (!playing || !root) return;
    return attachCarouselAutoplay(root, document, delay, () => {
      const { index, stops } = latest.current.state;
      if (index >= stops - 1) api.current?.goTo(0);
      else api.current?.step(1);
    });
  }, [playing, delay, latest]);

  const variables = {
    "--nexa-carousel-view": options.slidesPerView,
    "--nexa-carousel-gap": toLength(gap),
    "--nexa-carousel-slide-width": toLength(slideWidth),
    "--nexa-carousel-height": toLength(height),
    "--nexa-carousel-speed": `${options.speed}ms`,
  } as CSSProperties;
  const several = state.stops > 1;
  const arrow = (direction: -1 | 1) =>
    options.arrows !== "none" &&
    several && (
      <CarouselArrow
        direction={direction}
        label={direction === -1 ? texts.previous : texts.next}
        controls={viewportId}
        atEnd={!options.loop && (direction === -1 ? state.index <= 0 : state.index >= state.stops - 1)}
        api={api}
      />
    );

  return (
    <section
      {...rest}
      ref={merged}
      className={cx(getCarouselClassName(options), className)}
      style={{ ...variables, ...style }}
      aria-roledescription={texts.carousel}
    >
      {autoplay && several && (
        <button
          type="button"
          className="nexa-carousel__play"
          aria-label={playing ? texts.pause : texts.play}
          onClick={() => setWanted(!playing)}
        >
          <PathIcon d={playing ? CAROUSEL_PAUSE_ICON_PATH : CAROUSEL_PLAY_ICON_PATH} />
        </button>
      )}
      {arrow(-1)}
      <div
        ref={viewportRef}
        id={viewportId}
        className="nexa-carousel__viewport"
        role="group"
        aria-label={rest["aria-label"]}
        aria-labelledby={rest["aria-labelledby"]}
        tabIndex={0}
      >
        {children}
      </div>
      {arrow(1)}
      {options.indicators === "dots" && several && (
        <div className="nexa-carousel__footer">
          {Array.from({ length: state.stops }, (_, i) => (
            <button
              key={i}
              type="button"
              className="nexa-carousel__dot"
              aria-label={texts.goTo(i + 1)}
              aria-current={i === state.index || undefined}
              onClick={() => api.current?.goTo(i)}
            >
              {renderDot?.(i)}
            </button>
          ))}
        </div>
      )}
      {options.indicators === "numbers" && several && (
        <div className="nexa-carousel__footer nexa-carousel__numbers" aria-hidden="true">
          {state.index + 1} / {state.stops}
        </div>
      )}
      <div className="nexa-carousel__status" role="status">
        {status}
      </div>
    </section>
  );
}

interface CarouselArrowProps {
  direction: -1 | 1;
  label: string;
  controls: string;
  atEnd: boolean;
  api: RefObject<AttachedCarousel | null>;
}

function CarouselArrow({ direction, label, controls, atEnd, api }: CarouselArrowProps) {
  const back = direction === -1;
  return (
    <button
      type="button"
      className={cx("nexa-carousel__arrow", `nexa-carousel__arrow--${back ? "previous" : "next"}`)}
      aria-label={label}
      aria-controls={controls}
      // Not `disabled`: then the focus would be lost at the last slide.
      aria-disabled={atEnd || undefined}
      onClick={() => api.current?.step(direction)}
    >
      <PathIcon d={back ? CAROUSEL_PREVIOUS_ICON_PATH : CAROUSEL_NEXT_ICON_PATH} />
    </button>
  );
}

export interface CarouselSlideProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** One slide. Screen readers call it "2 of 5", unless you give it an `aria-label`. */
export function CarouselSlide({ className, ...rest }: CarouselSlideProps) {
  return <div role="group" {...rest} className={cx("nexa-carousel__slide", className)} />;
}
