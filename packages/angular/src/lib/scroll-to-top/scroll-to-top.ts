import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core";
import {
  SCROLL_TO_TOP_ICON_PATH,
  SCROLL_TO_TOP_LABEL,
  attachScrollToTop,
  createScroller,
  getScrollToTopClassName,
  goToTop,
  type ScrollToTopPlacement,
  type ScrollToTopSize,
  type ScrollToTopVariant,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * A round button in the corner that brings you back to the top.
 *
 *   <button nexaScrollToTop showProgress></button>
 *   <div #box>…</div> <button nexaScrollToTop [container]="box"></button>
 */
@Component({
  selector: "button[nexaScrollToTop]",
  imports: [NexaPathIcon],
  host: {
    type: "button",
    "[class]": "className()",
    "[attr.aria-label]": "label()",
    "(click)": "goUp()",
  },
  template: `
    @if (showProgress()) {
      <svg class="nexa-scroll-top__ring" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18.5" pathLength="1" />
        <circle cx="20" cy="20" r="18.5" pathLength="1" />
      </svg>
    }
    <ng-content><svg nexaPathIcon [d]="iconPath" /></ng-content>
  `,
})
export class NexaScrollToTop {
  /** Shows up after this many px. */
  readonly threshold = input(undefined, { transform: optionalNumber });
  /** The box that scrolls. Default: the page. */
  readonly container = input<HTMLElement | null>();
  readonly label = input(SCROLL_TO_TOP_LABEL);
  readonly placement = input<ScrollToTopPlacement>();
  readonly size = input<ScrollToTopSize>();
  readonly variant = input<ScrollToTopVariant>();
  /** A ring around the button shows how far you are. */
  readonly showProgress = input(false, { transform: booleanAttribute });

  protected readonly iconPath = SCROLL_TO_TOP_ICON_PATH;
  private readonly document = inject(DOCUMENT);
  protected readonly scroller = computed(() => createScroller(this.document, this.container()));
  protected goUp(): void {
    goToTop(this.scroller(), this.container() ?? this.document.body);
  }
  protected readonly className = computed(() =>
    getScrollToTopClassName({
      placement: this.placement(),
      size: this.size(),
      variant: this.variant(),
      showProgress: this.showProgress(),
      contained: !!this.container(),
    }),
  );

  constructor() {
    const button = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect((onCleanup) => onCleanup(attachScrollToTop(button, this.scroller(), this.threshold())));
  }
}
