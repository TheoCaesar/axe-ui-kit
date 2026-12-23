import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import {
  RATING_ICON_PATH,
  getRatingClassName,
  getRatingItems,
  getRatingLabel,
  isRatingClearKey,
  resolveRatingOptions,
  type InputOptions,
  type RatingColor,
  type RatingOptions,
} from "@nexa-ui/core";
import { FIELD_FOOTER, NexaField } from "../utils/field";
import { optionalNumber } from "../utils/floating";

/**
 * Your own symbol in place of the star. `filled` tells which of the two it is:
 *
 *   <ng-template nexaRatingIcon let-filled="filled">{{ filled ? "♥" : "♡" }}</ng-template>
 */
@Directive({ selector: "ng-template[nexaRatingIcon]" })
export class NexaRatingIcon {
  readonly template = inject<TemplateRef<{ filled: boolean }>>(TemplateRef);
}

/**
 * Give a number of stars, or show an average with `readOnly`.
 *
 *   <nexa-rating label="Your rating" [(value)]="stars" />
 *   <nexa-rating readOnly [value]="4.3" showLabel />
 */
@Component({
  selector: "nexa-rating",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <ng-template #star let-filled="filled">
      @if (icon(); as custom) {
        <ng-container [ngTemplateOutlet]="custom.template" [ngTemplateOutletContext]="{ filled: filled }" />
      } @else {
        <svg class="nexa-rating__star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path [attr.d]="starPath" />
        </svg>
      }
    </ng-template>
    @if (label()) {
      <span class="nexa-input__label" [id]="ids().label">
        {{ label() }}
        @if (field().required) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </span>
    }
    <div class="nexa-rating__row">
      <div
        class="nexa-rating__items"
        [id]="ids().input"
        [attr.role]="readOnly() ? 'img' : 'radiogroup'"
        [attr.aria-label]="groupLabel()"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-required]="!readOnly() && field().required ? 'true' : null"
        [attr.aria-invalid]="!readOnly() && field().invalid ? 'true' : null"
        [attr.aria-disabled]="!readOnly() && field().disabled ? 'true' : null"
        (pointerleave)="hover(null)"
        (keydown)="onKeyDown($event)"
        (focusout)="onTouched()"
      >
        @for (item of items(); track item.star) {
          <span class="nexa-rating__item" [style.--nexa-rating-fill]="item.fill + '%'">
            <span class="nexa-rating__icon" aria-hidden="true">
              <ng-container [ngTemplateOutlet]="star" [ngTemplateOutletContext]="{ filled: false }" />
            </span>
            <span class="nexa-rating__icon nexa-rating__icon--filled" aria-hidden="true">
              <ng-container [ngTemplateOutlet]="star" [ngTemplateOutletContext]="{ filled: true }" />
            </span>
            @if (!readOnly()) {
              @for (choice of item.choices; track choice) {
                <input
                  type="radio"
                  class="nexa-rating__input"
                  [class.nexa-rating__input--half]="choice % 1 !== 0"
                  [attr.name]="name() ?? ids().input"
                  [value]="choice"
                  [checked]="value() === choice"
                  [disabled]="field().disabled"
                  [required]="field().required"
                  [attr.aria-label]="getLabel()(choice, resolved().max)"
                  (change)="change(choice)"
                  (click)="onPress(choice, $event)"
                  (pointerenter)="onEnter(choice, $event)"
                />
              }
            }
          </span>
        }
      </div>
      @if (showLabel()) {
        <span class="nexa-rating__text" aria-hidden="true">{{ text() }}</span>
      }
    </div>
    ${FIELD_FOOTER}
    @if (readOnly() && name() && value() !== null) {
      <input type="hidden" [name]="name()" [value]="value()" />
    }
  `,
})
export class NexaRating extends NexaField {
  readonly color = input<RatingColor>();
  /** How many stars. */
  readonly max = input(undefined, { transform: optionalNumber });
  /** Half stars can be given too. */
  readonly allowHalf = input(false, { transform: booleanAttribute });
  /** Pressing the chosen star again takes it away. */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** Only shows a number, which can then be any part of a star. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** The name of a number of stars, such as "Good". Default: "4 of 5". */
  readonly getLabel = input<(value: number, max: number) => string>(getRatingLabel);
  /** Show the name next to the stars. */
  readonly showLabel = input(false, { transform: booleanAttribute });

  /** The number of stars, or null when not rated. Supports `[(value)]`. */
  readonly value = model<number | null>(null);
  /** The number of stars under the mouse, or null when it left. */
  readonly hoverChange = output<number | null>();

  protected readonly starPath = RATING_ICON_PATH;
  protected readonly icon = contentChild(NexaRatingIcon);
  private readonly hovered = signal<number | null>(null);

  private readonly options = computed<RatingOptions>(() => ({
    ...this.field(),
    color: this.color(),
    max: this.max(),
    allowHalf: this.allowHalf(),
    clearable: this.clearable(),
  }));
  protected readonly resolved = computed(() => resolveRatingOptions(this.options()));
  protected readonly className = computed(() => getRatingClassName(this.options()));
  private readonly shown = computed(() => this.hovered() ?? this.value());
  protected readonly items = computed(() => getRatingItems(this.shown(), this.options()));
  protected readonly text = computed(() => {
    const shown = this.shown();
    return shown === null ? "" : this.getLabel()(shown, this.resolved().max);
  });
  protected readonly groupLabel = computed(() => {
    const own = this.label() ? undefined : this.ariaLabel();
    if (!this.readOnly()) return own ?? null;
    return [own, this.getLabel()(this.value() ?? 0, this.resolved().max)].filter(Boolean).join(" ");
  });
  protected readonly labelledBy = computed(() => {
    if (!this.label()) return null;
    const { label, input } = this.ids();
    return this.readOnly() ? `${label} ${input}` : label;
  });

  writeValue(value: unknown): void {
    this.value.set(typeof value === "number" ? value : null);
  }

  protected override getFieldOptions(): Partial<InputOptions> {
    return { readOnly: this.readOnly() };
  }

  protected change(value: number | null): void {
    if (value === this.value()) return;
    this.value.set(value);
    this.onChange(value);
  }

  /** Pressing the chosen one doesn't change a radio, so take the click. */
  protected onPress(choice: number, event: Event): void {
    if (!this.clearable() || this.value() !== choice) return;
    (event.target as HTMLInputElement).checked = false;
    this.change(null);
  }

  protected onEnter(choice: number, event: PointerEvent): void {
    if (event.pointerType === "mouse" && !this.field().disabled) this.hover(choice);
  }

  protected hover(value: number | null): void {
    if (value === this.hovered()) return;
    this.hovered.set(value);
    this.hoverChange.emit(value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.locked() || !this.clearable() || !isRatingClearKey(event.key)) return;
    event.preventDefault();
    this.change(null);
  }
}

/** Everything needed for ratings, for one `imports` entry. */
export const NEXA_RATING = [NexaRating, NexaRatingIcon] as const;
