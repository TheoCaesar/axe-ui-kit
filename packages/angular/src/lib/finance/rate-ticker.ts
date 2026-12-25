import { NgTemplateOutlet } from "@angular/common";
import { Component, booleanAttribute, computed, input, numberAttribute, output, signal } from "@angular/core";
import {
  PAUSE_ICON_PATH,
  PLAY_ICON_PATH,
  RATE_TICKER_LABELS,
  cx,
  getFinanceBoxClassName,
  getRateTickerItem,
  type RateTickerItem,
  type RateTickerLabels,
  type RateTickerVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaPathIcon } from "../utils/icon";
import { NexaFinanceBox } from "./finance-base";
import { NexaSparkline } from "./sparkline";

/**
 * Rates or prices with how much they changed. It stops when you point at it, and there is a button to pause it.
 *
 *   <nexa-rate-ticker [items]="[{ id: 'eurusd', label: 'EUR/USD', value: 1.0842, change: 0.32 }]" />
 */
@Component({
  selector: "nexa-rate-ticker",
  imports: [NexaButton, NexaPathIcon, NexaSparkline, NgTemplateOutlet],
  host: {
    role: "group",
    "[class]": "className()",
    "[attr.aria-label]": "texts().title",
    "[style.--nexa-ticker-duration]": "duration() + 's'",
  },
  template: `
    <ng-template #content let-one>
      <span class="nexa-ticker__label">{{ one.item.label }}</span>
      <span class="nexa-ticker__value">{{ one.view.value }}</span>
      @if (one.view.change) {
        <span [class]="'nexa-ticker__change nexa-ticker__change--' + one.view.trend">
          <span aria-hidden="true">{{ one.view.arrow }}</span>
          <span class="nexa-visually-hidden">{{ one.view.direction }} </span>
          {{ one.view.change }}
        </span>
      }
      @if (one.item.history) {
        <nexa-sparkline [data]="one.item.history" />
      }
    </ng-template>
    <!-- The row can be scrolled with the keyboard. -->
    <div class="nexa-ticker__view" [attr.tabindex]="layout() === 'row' && !pressable() ? 0 : null">
      <div class="nexa-ticker__track">
        @for (copy of copies(); track copy) {
          <ul
            class="nexa-ticker__list"
            role="list"
            [attr.aria-hidden]="copy || null"
            [attr.inert]="copy ? '' : null"
          >
            @for (one of rows(); track one.item.id) {
              <li>
                @if (pressable()) {
                  <button
                    type="button"
                    class="nexa-ticker__item nexa-ticker__item--pressable"
                    (click)="pressed.emit(one.item)"
                  >
                    <ng-container
                      [ngTemplateOutlet]="content"
                      [ngTemplateOutletContext]="{ $implicit: one }"
                    />
                  </button>
                } @else {
                  <span class="nexa-ticker__item">
                    <ng-container
                      [ngTemplateOutlet]="content"
                      [ngTemplateOutletContext]="{ $implicit: one }"
                    />
                  </span>
                }
              </li>
            }
          </ul>
        }
      </div>
    </div>
    @if (layout() === "scroll") {
      <button
        nexaButton
        class="nexa-ticker__pause"
        type="button"
        size="sm"
        variant="ghost"
        iconOnly
        [attr.aria-label]="paused() ? texts().play : texts().pause"
        (click)="paused.set(!paused())"
      >
        <svg nexaPathIcon [d]="paused() ? playPath : pausePath" />
      </button>
    }
  `,
})
export class NexaRateTicker extends NexaFinanceBox {
  readonly items = input.required<readonly RateTickerItem[]>();
  /** "scroll" moves by itself, "row" you scroll yourself, "grid" shows all at once. */
  readonly layout = input<RateTickerVariant>("scroll");
  /** Seconds for one time round. */
  readonly duration = input(40, { transform: numberAttribute });
  /** Makes every rate a button. */
  readonly pressable = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<RateTickerLabels>>();
  readonly pressed = output<RateTickerItem>();

  protected readonly playPath = PLAY_ICON_PATH;
  protected readonly pausePath = PAUSE_ICON_PATH;
  protected readonly paused = signal(false);
  protected readonly texts = computed(() => ({ ...RATE_TICKER_LABELS, ...this.labels() }));
  /** A second list follows the first, so there is no gap. */
  protected readonly copies = computed(() => (this.layout() === "scroll" ? [false, true] : [false]));
  protected readonly rows = computed(() =>
    this.items().map((item) => ({ item, view: getRateTickerItem(item, this.locale(), this.labels()) })),
  );
  protected readonly className = computed(() =>
    cx(
      getFinanceBoxClassName("ticker", { variant: this.variant(), bordered: this.bordered() }),
      `nexa-ticker--${this.layout()}`,
      this.paused() && "nexa-ticker--paused",
    ),
  );
}
