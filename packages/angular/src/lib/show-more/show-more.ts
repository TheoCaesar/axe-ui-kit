import {
  Component,
  type ElementRef,
  afterRenderEffect,
  computed,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  SHOW_MORE_LABELS,
  TRUNCATED_LABELS,
  attachShowMore,
  createId,
  focusShowMoreRow,
  getNextShown,
  watchTruncation,
  type ButtonColor,
  type ButtonSize,
  type ButtonVariant,
  type ShowMoreLabels,
  type TruncatedLabels,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { optionalNumber } from "../utils/floating";

/**
 * The first lines of a long text. The button is only there when the text
 * doesn't fit: `<nexa-truncated-text [lines]="2">…</nexa-truncated-text>`.
 */
@Component({
  selector: "nexa-truncated-text",
  host: {
    class: "nexa-truncated",
    style: "display: block",
    "[style.--nexa-lines]": "lines()",
    "[attr.data-expanded]": "expanded() ? '' : null",
  },
  template: `
    <div #text class="nexa-truncated__text" [id]="textId"><ng-content /></div>
    @if (truncated() || expanded()) {
      <button
        type="button"
        class="nexa-link nexa-link--primary nexa-link--underline-hover"
        [attr.aria-expanded]="expanded()"
        [attr.aria-controls]="textId"
        (click)="expanded.set(!expanded())"
      >
        {{ expanded() ? texts().less : texts().more }}
      </button>
    }
  `,
})
export class NexaTruncatedText {
  /** How many lines to show. */
  readonly lines = input(3, { transform: numberAttribute });
  readonly labels = input<Partial<TruncatedLabels>>({});
  /** Supports `[(expanded)]`. */
  readonly expanded = model(false);

  protected readonly textId = createId("nexa-truncated");
  protected readonly truncated = signal(false);
  protected readonly texts = computed(() => ({ ...TRUNCATED_LABELS, ...this.labels() }));
  private readonly text = viewChild.required<ElementRef<HTMLElement>>("text");

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.lines();
      // While all of it shows there is nothing to measure; the button then stays as it was.
      if (this.expanded()) return;
      const text = this.text().nativeElement;
      onCleanup(watchTruncation(text, (truncated) => this.truncated.set(truncated)));
    });
  }
}

/**
 * The first rows of a list, and a button for the rest.
 *
 *   <nexa-show-more [initial]="3"><ul>…</ul></nexa-show-more>
 */
@Component({
  selector: "nexa-show-more",
  imports: [NexaButton],
  host: { class: "nexa-show-more" },
  template: `
    <div #box class="nexa-show-more__items" [id]="boxId"><ng-content /></div>
    @if (total() > initial()) {
      <div class="nexa-show-more__actions">
        <button
          nexaButton
          [variant]="buttonVariant()"
          [size]="buttonSize()"
          [color]="buttonColor()"
          [attr.aria-expanded]="left() === 0"
          [attr.aria-controls]="boxId"
          (click)="press()"
        >
          {{ left() > 0 ? texts().more(next() - shown()) : texts().less }}
        </button>
      </div>
    }
  `,
})
export class NexaShowMore {
  /** How many rows to show at first. */
  readonly initial = input(5, { transform: numberAttribute });
  /** How many to add with each press. Default: all of them. */
  readonly step = input(undefined, { transform: optionalNumber });
  readonly labels = input<Partial<ShowMoreLabels>>({});
  readonly buttonVariant = input<ButtonVariant>("secondary");
  readonly buttonSize = input<ButtonSize>();
  readonly buttonColor = input<ButtonColor>();
  readonly shownChange = output<number>();

  protected readonly boxId = createId("nexa-show-more");
  protected readonly total = signal(0);
  protected readonly shown = linkedSignal(() => this.initial());
  protected readonly left = computed(() => Math.max(0, this.total() - this.shown()));
  protected readonly next = computed(() => getNextShown(this.shown(), this.total(), this.step()));
  protected readonly texts = computed(() => ({ ...SHOW_MORE_LABELS, ...this.labels() }));
  private readonly box = viewChild.required<ElementRef<HTMLElement>>("box");
  private focusRow: number | null = null;

  constructor() {
    afterRenderEffect((onCleanup) => {
      const box = this.box().nativeElement;
      const shown = this.shown();
      untracked(() => {
        onCleanup(attachShowMore(box, shown, (total) => this.total.set(total)));
        if (this.focusRow !== null) focusShowMoreRow(box, this.focusRow);
        this.focusRow = null;
      });
    });
  }

  protected press(): void {
    const more = this.left() > 0;
    const next = more ? this.next() : this.initial();
    this.focusRow = more ? this.shown() : null;
    // Rows that come later show too when somebody asked for all of them.
    this.shown.set(more && next === this.total() ? Infinity : next);
    this.shownChange.emit(next);
  }
}
