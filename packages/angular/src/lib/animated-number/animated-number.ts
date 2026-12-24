import {
  Component,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  numberAttribute,
  untracked,
  viewChild,
} from "@angular/core";
import { countTo, getNumberFormatter, watchVisible } from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/** A number that counts up, or down, to its value: `<nexa-animated-number [value]="12500" suffix="+" />`. */
@Component({
  selector: "nexa-animated-number",
  host: { class: "nexa-number" },
  template: `<span #text aria-hidden="true" [textContent]="final()"></span
    ><span class="nexa-visually-hidden">{{ final() }}</span>`,
})
export class NexaAnimatedNumber {
  readonly value = input.required({ transform: numberAttribute });
  /** Where the first count starts. After that it goes on from the number on screen. */
  readonly from = input(0, { transform: numberAttribute });
  /** In ms. */
  readonly duration = input(undefined, { transform: optionalNumber });
  /** Such as "nl". Default: the language of the browser. */
  readonly locale = input<string>();
  /** As in `Intl.NumberFormat`: `{ style: 'currency', currency: 'EUR' }`. */
  readonly format = input<Intl.NumberFormatOptions>();
  readonly prefix = input("");
  readonly suffix = input("");
  /** Waits until it is on screen. */
  readonly startWhenVisible = input(true, { transform: booleanAttribute });

  private readonly text = viewChild.required<ElementRef<HTMLElement>>("text");
  private readonly toText = computed(() => {
    const formatter = getNumberFormatter(this.value(), this.locale(), this.format());
    const [prefix, suffix] = [this.prefix(), this.suffix()];
    return (n: number) => `${prefix}${formatter(n)}${suffix}`;
  });
  protected readonly final = computed(() => this.toText()(this.value()));
  private current: number | null = null;

  constructor() {
    afterRenderEffect((onCleanup) => {
      const element = this.text().nativeElement;
      const toText = this.toText();
      const [to, duration, wait] = [this.value(), this.duration(), this.startWhenVisible()];
      // Straight into the element: 60 times a second is too much for change detection.
      const onStep = (n: number) => {
        this.current = n;
        element.textContent = toText(n);
      };
      const from = () => (this.current ??= untracked(this.from));
      let stopCount = () => {};
      const start = () => {
        stopCount = countTo({ from: from(), to, duration, onStep });
      };
      onStep(from());
      const stopWatch = wait ? watchVisible(element, { onVisible: start }) : () => {};
      if (!wait) start();
      onCleanup(() => {
        stopWatch();
        stopCount();
      });
    });
  }
}
