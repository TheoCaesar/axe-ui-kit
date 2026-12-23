import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  CAROUSEL_INTERVAL,
  CAROUSEL_LABELS,
  CAROUSEL_NEXT_ICON_PATH,
  CAROUSEL_PAUSE_ICON_PATH,
  CAROUSEL_PLAY_ICON_PATH,
  CAROUSEL_PREVIOUS_ICON_PATH,
  attachCarousel,
  attachCarouselAutoplay,
  createId,
  getCarouselClassName,
  resolveCarouselOptions,
  type AttachedCarousel,
  type CarouselAlignment,
  type CarouselArrows,
  type CarouselEffect,
  type CarouselIndicators,
  type CarouselLabels,
  type CarouselOrientation,
  type CarouselState,
  type CarouselStep,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** A number is px. */
function toLength(value: number | string | undefined): string | undefined {
  return typeof value === "number" || (value && !Number.isNaN(Number(value))) ? `${value}px` : value;
}

/** One slide. Screen readers call it "2 of 5", unless you give it an `aria-label`. */
@Directive({ selector: "[nexaCarouselSlide]", host: { class: "nexa-carousel__slide", role: "group" } })
export class NexaCarouselSlide {}

/** Your own content of a dot, such as a small picture: `<ng-template nexaCarouselDot let-index>`. */
@Directive({ selector: "ng-template[nexaCarouselDot]" })
export class NexaCarouselDot {
  readonly template = inject<TemplateRef<{ $implicit: number }>>(TemplateRef);
}

/**
 * A strip of slides that you scroll through.
 *
 *   <section nexaCarousel ariaLabel="Photos" loop>
 *     <div nexaCarouselSlide><img src="…" alt="…" /></div>
 *     <div nexaCarouselSlide>…</div>
 *   </section>
 */
@Component({
  selector: "section[nexaCarousel]",
  imports: [NgTemplateOutlet, NexaPathIcon],
  host: {
    "[class]": "className()",
    "[style.--nexa-carousel-view]": "options().slidesPerView",
    "[style.--nexa-carousel-gap]": "gap()",
    "[style.--nexa-carousel-slide-width]": "slideWidth()",
    "[style.--nexa-carousel-height]": "height()",
    "[style.--nexa-carousel-speed]": "options().speed + 'ms'",
    "[attr.aria-label]": "ariaLabel()",
    "[attr.aria-roledescription]": "texts().carousel",
  },
  template: `
    @if (autoplay() && several()) {
      <button
        type="button"
        class="nexa-carousel__play"
        [attr.aria-label]="playing() ? texts().pause : texts().play"
        (click)="wanted.set(!playing())"
      >
        <svg nexaPathIcon [d]="playing() ? pausePath : playPath" />
      </button>
    }
    <!-- Not disabled: then the focus would be lost at the last slide. -->
    @if (showArrows()) {
      <button
        type="button"
        class="nexa-carousel__arrow nexa-carousel__arrow--previous"
        [attr.aria-label]="texts().previous"
        [attr.aria-controls]="viewportId"
        [attr.aria-disabled]="!loop() && state().index <= 0 ? 'true' : null"
        (click)="step(-1)"
      >
        <svg nexaPathIcon [d]="previousPath" />
      </button>
    }
    <div
      #viewport
      class="nexa-carousel__viewport"
      role="group"
      tabindex="0"
      [id]="viewportId"
      [attr.aria-label]="ariaLabel()"
    >
      <ng-content />
    </div>
    @if (showArrows()) {
      <button
        type="button"
        class="nexa-carousel__arrow nexa-carousel__arrow--next"
        [attr.aria-label]="texts().next"
        [attr.aria-controls]="viewportId"
        [attr.aria-disabled]="!loop() && state().index >= state().stops - 1 ? 'true' : null"
        (click)="step(1)"
      >
        <svg nexaPathIcon [d]="nextPath" />
      </button>
    }
    @if (several() && options().indicators === "dots") {
      <div class="nexa-carousel__footer">
        @for (dot of dots(); track dot) {
          <button
            type="button"
            class="nexa-carousel__dot"
            [attr.aria-label]="texts().goTo(dot + 1)"
            [attr.aria-current]="dot === state().index ? 'true' : null"
            (click)="goTo(dot)"
          >
            @if (ownDot(); as own) {
              <ng-container
                [ngTemplateOutlet]="own.template"
                [ngTemplateOutletContext]="{ $implicit: dot }"
              />
            }
          </button>
        }
      </div>
    }
    @if (several() && options().indicators === "numbers") {
      <div class="nexa-carousel__footer nexa-carousel__numbers" aria-hidden="true">
        {{ state().index + 1 }} / {{ state().stops }}
      </div>
    }
    <div class="nexa-carousel__status" role="status">{{ status() }}</div>
  `,
})
export class NexaCarousel {
  readonly ariaLabel = input.required<string>();
  readonly orientation = input<CarouselOrientation>();
  /** "fade" shows one slide at a time, on the same spot. */
  readonly effect = input<CarouselEffect>();
  readonly arrows = input<CarouselArrows>();
  readonly indicators = input<CarouselIndicators>();
  readonly align = input<CarouselAlignment>();
  /** How far the arrows go: one slide, or everything in view. */
  readonly stepBy = input<CarouselStep>();
  /** How many slides are in view. 1.2 shows a bit of the next one. */
  readonly slidesPerView = input(undefined, { transform: optionalNumber });
  /** After the last slide comes the first. */
  readonly loop = input(false, { transform: booleanAttribute });
  /** Drag with the mouse. Fingers always can. */
  readonly mouseDrag = input(true, { transform: booleanAttribute });
  /** Moves by itself, and adds a pause button. */
  readonly autoplay = input(false, { transform: booleanAttribute });
  /** With `autoplay`: the time between two moves, in ms. */
  readonly interval = input(undefined, { transform: optionalNumber });
  /** How long going to another slide takes, in ms. */
  readonly speed = input(undefined, { transform: optionalNumber });
  /** Space between the slides, such as "1rem" or a number of px. */
  readonly gap = input(undefined, { transform: toLength });
  /** Fixed width of a slide, instead of `slidesPerView`. */
  readonly slideWidth = input(undefined, { transform: toLength });
  /** Height of a vertical carousel. */
  readonly height = input(undefined, { transform: toLength });
  /** Texts, for translation. */
  readonly labels = input<Partial<CarouselLabels>>({});
  /** Where it stands, from 0. Supports `[(index)]`. */
  readonly index = model(0);

  protected readonly ownDot = contentChild(NexaCarouselDot);
  private readonly slides = contentChildren(NexaCarouselSlide);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>("viewport");
  protected readonly viewportId = createId("nexa-carousel");
  protected readonly previousPath = CAROUSEL_PREVIOUS_ICON_PATH;
  protected readonly nextPath = CAROUSEL_NEXT_ICON_PATH;
  protected readonly playPath = CAROUSEL_PLAY_ICON_PATH;
  protected readonly pausePath = CAROUSEL_PAUSE_ICON_PATH;

  protected readonly options = computed(() =>
    resolveCarouselOptions({
      orientation: this.orientation(),
      effect: this.effect(),
      arrows: this.arrows(),
      indicators: this.indicators(),
      align: this.align(),
      step: this.stepBy(),
      slidesPerView: this.slidesPerView(),
      loop: this.loop(),
      mouseDrag: this.mouseDrag(),
      speed: this.speed(),
    }),
  );
  protected readonly className = computed(() => getCarouselClassName(this.options()));
  protected readonly texts = computed(() => ({ ...CAROUSEL_LABELS, ...this.labels() }));

  private readonly measured = signal<CarouselState | null>(null);
  protected readonly state = computed<CarouselState>(() => {
    const slides = this.slides().length;
    const { effect, slidesPerView } = this.options();
    // A guess until it is measured.
    const stops = effect === "fade" ? slides : Math.max(1, slides - Math.floor(slidesPerView) + 1);
    return this.measured() ?? { index: this.index(), stops, slides, label: "" };
  });
  protected readonly status = signal("");
  protected readonly several = computed(() => this.state().stops > 1);
  protected readonly showArrows = computed(() => this.several() && this.options().arrows !== "none");
  protected readonly dots = computed(() => Array.from({ length: this.state().stops }, (_, i) => i));

  private readonly reduced = signal(false);
  /** null: nobody touched the button yet. */
  protected readonly wanted = signal<boolean | null>(null);
  protected readonly playing = computed(() => this.autoplay() && (this.wanted() ?? !this.reduced()));
  private readonly api = signal<AttachedCarousel | null>(null);

  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const viewport = this.viewport().nativeElement;
      const motion = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
      const onMotion = () => this.reduced.set(motion?.matches ?? false);
      onMotion();
      motion?.addEventListener("change", onMotion);
      let ready = false;
      let at = this.index();
      const api = attachCarousel(viewport, {
        getOptions: () => this.options(),
        getLabels: () => this.texts(),
        isRtl: () => getComputedStyle(viewport).direction === "rtl",
        prefersReducedMotion: () => this.reduced(),
        onChange: (next) => {
          if (!ready) return;
          this.measured.set(next);
          if (next.index === at) return;
          at = next.index;
          // While it moves by itself, a screen reader shouldn't keep talking.
          if (!this.playing()) this.status.set(next.label);
          this.index.set(next.index);
        },
      });
      api.goTo(at, false);
      ready = true;
      api.refresh();
      this.api.set(api);
      destroyRef.onDestroy(() => {
        motion?.removeEventListener("change", onMotion);
        api.detach();
      });
    });

    afterRenderEffect(() => {
      const index = this.index();
      const api = this.api();
      if (api && index !== untracked(this.state).index) untracked(() => api.goTo(index));
    });
    // Other options, other places to stop.
    afterRenderEffect(() => {
      this.options();
      this.gap();
      this.slideWidth();
      this.height();
      this.texts();
      const api = this.api();
      untracked(() => api?.update());
    });
    afterRenderEffect((onCleanup) => {
      const api = this.api();
      // A move is over before the next one starts.
      const delay = Math.max(this.interval() ?? CAROUSEL_INTERVAL, this.options().speed);
      if (!api || !this.playing()) return;
      onCleanup(
        attachCarouselAutoplay(root, doc, delay, () => {
          const { index, stops } = this.state();
          if (index >= stops - 1) api.goTo(0);
          else api.step(1);
        }),
      );
    });
  }

  protected step(direction: -1 | 1): void {
    this.api()?.step(direction);
  }

  protected goTo(index: number): void {
    this.api()?.goTo(index);
  }
}

export const NEXA_CAROUSEL = [NexaCarousel, NexaCarouselSlide, NexaCarouselDot] as const;
