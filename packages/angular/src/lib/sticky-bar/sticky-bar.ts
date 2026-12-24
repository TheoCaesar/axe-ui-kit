import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from "@angular/core";
import {
  STICKY_BAR_CLASS,
  attachStickyBar,
  getStickyBarClassName,
  type StickyBarAlign,
  type StickyBarOptions,
  type StickyBarPlacement,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/**
 * A bar that stays in view, such as "Save" and "Cancel" below a long form.
 *
 *   <nexa-sticky-bar>3 changes <button nexaButton>Save</button></nexa-sticky-bar>
 */
@Component({
  selector: "nexa-sticky-bar",
  host: {
    "[class]": "className()",
    "[style.--nexa-sticky-offset]": "offset() === undefined ? null : offset() + 'px'",
  },
  template: "<ng-content />",
})
export class NexaStickyBar {
  readonly placement = input<StickyBarPlacement>("bottom");
  readonly align = input<StickyBarAlign>();
  /** Goes away while scrolling down, and comes back while scrolling up. */
  readonly hideOnScroll = input(false, { transform: booleanAttribute });
  /** Rounded, with some space around it. */
  readonly floating = input(false, { transform: booleanAttribute });
  /** A thin line around it, or on the side of the page. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Room to the edge in px, for example for a Navbar that sticks there too. */
  readonly offset = input(undefined, { transform: optionalNumber });
  readonly stuckChange = output<boolean>();

  private readonly options = computed<StickyBarOptions>(() => ({
    placement: this.placement(),
    align: this.align(),
    hideOnScroll: this.hideOnScroll(),
    floating: this.floating(),
    bordered: this.bordered(),
  }));
  protected readonly className = computed(() => getStickyBarClassName(this.options()));

  constructor() {
    const bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      // Next to the bar, where it would be without sticking.
      const mark = doc.createElement("span");
      mark.className = `${STICKY_BAR_CLASS}__mark`;
      mark.setAttribute("aria-hidden", "true");
      if (this.placement() === "top") bar.before(mark);
      else bar.after(mark);
      const stop = attachStickyBar(bar, mark, {
        doc,
        getOptions: () => this.options(),
        onStuckChange: (stuck) => this.stuckChange.emit(stuck),
      });
      onCleanup(() => {
        stop();
        mark.remove();
      });
    });
  }
}
