import {
  Component,
  Directive,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  INFINITE_SCROLL_DISTANCE,
  INFINITE_SCROLL_LABELS,
  findScrollParent,
  getInfiniteScrollView,
  watchVisible,
  type InfiniteScrollLabels,
  type InfiniteScrollMode,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaLoader } from "../loader/loader";
import { optionalNumber } from "../utils/floating";

/** In place of the moving dots: `<nexa-spinner nexaInfiniteScrollLoader />`. */
@Directive({ selector: "[nexaInfiniteScrollLoader]" })
export class NexaInfiniteScrollLoader {}

/**
 * Loads more when you come near the end of a list.
 *
 *   <nexa-infinite-scroll [hasMore]="hasMore()" [loading]="loading()" (loadMore)="load()">
 *     <ul>…</ul>
 *   </nexa-infinite-scroll>
 */
@Component({
  selector: "nexa-infinite-scroll",
  imports: [NexaButton, NexaLoader],
  host: { class: "nexa-infinite-scroll", style: "display: block" },
  template: `
    <ng-content />
    <div #mark class="nexa-infinite-scroll__mark" aria-hidden="true"></div>
    <div class="nexa-infinite-scroll__foot">
      <div
        role="status"
        class="nexa-infinite-scroll__status"
        [class.nexa-infinite-scroll__status--error]="view() === 'error'"
      >
        @switch (view()) {
          @case ("loading") {
            <ng-content select="[nexaInfiniteScrollLoader]" />
            @if (!ownLoader()) {
              <nexa-loader label="" />
            }
            <span>{{ texts().loading }}</span>
          }
          @case ("error") {
            {{ texts().error }}
          }
          @case ("end") {
            {{ texts().end }}
          }
        }
      </div>
      @if (view() === "error") {
        <button nexaButton variant="secondary" size="sm" (click)="load()">{{ texts().retry }}</button>
      } @else if (view() === "button") {
        <button nexaButton variant="secondary" (click)="load()">{{ texts().more }}</button>
      }
    </div>
  `,
})
export class NexaInfiniteScroll {
  /** Is there more to load? */
  readonly hasMore = input.required({ transform: booleanAttribute });
  /** Set it to true in your `(loadMore)`, or it asks again. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Shows a message and "Try again". */
  readonly error = input(false, { transform: booleanAttribute });
  /** "auto": while scrolling. "button": only after a press. */
  readonly mode = input<InfiniteScrollMode>();
  /** Load this many times by itself, and then show the button. Good when something is below the list. */
  readonly autoLoads = input(undefined, { transform: optionalNumber });
  /** Starts this many px before the end is in view. */
  readonly distance = input(INFINITE_SCROLL_DISTANCE, { transform: numberAttribute });
  readonly labels = input<Partial<InfiniteScrollLabels>>({});
  readonly loadMore = output<void>();

  protected readonly ownLoader = contentChild(NexaInfiniteScrollLoader);
  protected readonly texts = computed(() => ({ ...INFINITE_SCROLL_LABELS, ...this.labels() }));
  private readonly loads = signal(0);
  protected readonly view = computed(() =>
    getInfiniteScrollView({
      hasMore: this.hasMore(),
      loading: this.loading(),
      error: this.error(),
      mode: this.mode(),
      autoLoads: this.autoLoads(),
      loads: this.loads(),
    }),
  );
  private readonly mark = viewChild.required<ElementRef<HTMLElement>>("mark");

  constructor() {
    afterRenderEffect((onCleanup) => {
      if (this.view() !== "auto") return;
      const mark = this.mark().nativeElement;
      const distance = this.distance();
      untracked(() =>
        onCleanup(
          watchVisible(mark, {
            onVisible: () => this.load(),
            distance,
            root: findScrollParent(mark),
            // A short part can leave the end in view. Then it loads the next one too.
            repeat: true,
          }),
        ),
      );
    });
  }

  protected load(): void {
    this.loads.update((n) => n + 1);
    this.loadMore.emit();
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_INFINITE_SCROLL = [NexaInfiniteScroll, NexaInfiniteScrollLoader] as const;
