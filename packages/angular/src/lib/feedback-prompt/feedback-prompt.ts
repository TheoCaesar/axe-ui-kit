import {
  Component,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  COPY_ICON_PATHS,
  FEEDBACK_LABELS,
  FEEDBACK_RATINGS,
  getFeedbackClassName,
  type FeedbackAnswer,
  type FeedbackLabels,
  type FeedbackRatingInput,
  type FeedbackScale,
  type FeedbackStep,
  type FeedbackVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaTextarea } from "../textarea/textarea";
import { NexaPathIcon } from "../utils/icon";

/** "Was this helpful?", with room for a comment: `<nexa-feedback-prompt (submitted)="save($event)" />`. */
@Component({
  selector: "nexa-feedback-prompt",
  imports: [NexaButton, NexaPathIcon, NexaTextarea],
  host: { style: "display: contents" },
  template: `
    <form [class]="className()" [attr.data-step]="step()" (submit)="onSubmit($event)">
      @if (step() !== "done") {
        <fieldset class="nexa-feedback__question">
          <legend>{{ texts().question }}</legend>
          <span class="nexa-feedback__ratings">
            @for (option of options(); track option.value) {
              <button
                type="button"
                class="nexa-feedback__rating"
                [attr.aria-pressed]="option.value === rating()"
                [attr.title]="scale() === 'faces' ? option.label : null"
                (click)="rate(option.value)"
              >
                <svg nexaPathIcon [d]="option.iconPath" />
                <span [class.nexa-visually-hidden]="scale() === 'faces'">{{ option.label }}</span>
              </button>
            }
          </span>
        </fieldset>
      }
      @if (step() === "comment") {
        <div class="nexa-feedback__comment">
          <nexa-textarea
            fullWidth
            rows="3"
            [label]="texts().comment"
            [placeholder]="texts().placeholder"
            [(value)]="text"
          />
          <button nexaButton type="submit" size="sm">{{ texts().send }}</button>
        </div>
      }
      <div role="status">
        @if (step() === "done") {
          <p #thanks class="nexa-feedback__thanks" tabindex="-1">
            <svg nexaPathIcon [d]="tickPath" />{{ texts().thanks }}
          </p>
        }
      </div>
    </form>
  `,
})
export class NexaFeedbackPrompt {
  /** Thumbs up and down, or four faces. */
  readonly scale = input<FeedbackScale>("thumbs");
  /** "card" has a background of its own; "inline" is for below an article. */
  readonly variant = input<FeedbackVariant>();
  /** A thin line around it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Your own ratings, in place of those of `scale`. */
  readonly ratings = input<readonly FeedbackRatingInput[]>();
  /** Asks for a comment after the rating. */
  readonly comment = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<FeedbackLabels>>({});
  /** At once when somebody picks a rating, so you have it even when nothing follows. */
  readonly rated = output<string>();
  /** At the end, with the comment. */
  readonly submitted = output<FeedbackAnswer>();

  protected readonly tickPath = COPY_ICON_PATHS.copied;
  protected readonly texts = computed(() => ({ ...FEEDBACK_LABELS, ...this.labels() }));
  protected readonly options = computed(() => this.ratings() ?? FEEDBACK_RATINGS[this.scale()]);
  protected readonly step = signal<FeedbackStep>("ask");
  protected readonly rating = signal<string | null>(null);
  protected readonly text = signal("");
  private readonly thanks = viewChild<ElementRef<HTMLElement>>("thanks");
  protected readonly className = computed(() =>
    getFeedbackClassName({ scale: this.scale(), variant: this.variant(), bordered: this.bordered() }),
  );

  constructor() {
    // The button that had the focus is gone.
    afterRenderEffect(() => this.thanks()?.nativeElement.focus());
  }

  protected rate(rating: string): void {
    if (rating === this.rating()) return;
    this.rating.set(rating);
    this.rated.emit(rating);
    if (this.comment()) {
      this.step.set("comment");
      return;
    }
    this.step.set("done");
    this.submitted.emit({ rating, comment: "" });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const rating = this.rating();
    if (rating === null) return;
    this.step.set("done");
    this.submitted.emit({ rating, comment: this.text().trim() });
  }
}
