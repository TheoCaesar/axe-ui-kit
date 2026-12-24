import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from "@angular/core";
import {
  attachScrollArea,
  getScrollAreaClassName,
  type ScrollAreaHint,
  type ScrollAreaOrientation,
} from "@nexa-ui/core";

/**
 * A box that scrolls and shows on which side there is more.
 *
 *   <nexa-scroll-area maxHeight="240" label="Rules">…</nexa-scroll-area>
 */
@Component({
  selector: "nexa-scroll-area",
  host: { "[class]": "className()", "[style.--nexa-scroll-height]": "height()" },
  template: `
    <div
      #viewport
      class="nexa-scroll-area__viewport"
      [attr.role]="label() ? 'region' : null"
      [attr.aria-label]="label() ?? null"
    >
      <ng-content />
    </div>
    <span class="nexa-scroll-area__hint" aria-hidden="true"></span>
  `,
})
export class NexaScrollArea {
  readonly orientation = input<ScrollAreaOrientation>();
  /** How it shows that there is more: a shadow at the edge, or content that fades out. */
  readonly hint = input<ScrollAreaHint>();
  /** A thin line around it. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Hides the bar. It still scrolls, but fewer people will notice, so keep a hint. */
  readonly hideScrollbar = input(false, { transform: booleanAttribute });
  /** It scrolls when it gets higher than this: 240 (px) or "50vh". */
  readonly maxHeight = input<number | string>();
  /** The name of the box for screen readers. */
  readonly label = input<string>();

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>("viewport");
  /** The element that scrolls. */
  readonly viewportElement = computed(() => this.viewport().nativeElement);
  protected readonly height = computed(() => {
    const height = this.maxHeight();
    if (height === undefined || height === "") return null;
    return Number.isNaN(Number(height)) ? String(height) : `${height}px`;
  });
  protected readonly className = computed(() =>
    getScrollAreaClassName({
      orientation: this.orientation(),
      hint: this.hint(),
      bordered: this.bordered(),
      hideScrollbar: this.hideScrollbar(),
    }),
  );

  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect((onCleanup) => onCleanup(attachScrollArea(root, this.viewportElement())));
  }
}
