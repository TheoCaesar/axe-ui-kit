import { Component, Directive, booleanAttribute, computed, input } from "@angular/core";
import {
  STAT_LABELS,
  createId,
  formatStatValue,
  getStatChange,
  getStatClassName,
  getStatGroupClassName,
  type StatAlign,
  type StatChangeVariant,
  type StatGoodWhen,
  type StatGroupVariant,
  type StatLabels,
  type StatNumberFormat,
  type StatOptions,
  type StatSize,
} from "@nexa-ui/core";
import { NexaSkeleton } from "../skeleton/skeleton";

/** Before the label: `<svg nexaStatIcon …>`. */
@Directive({ selector: "[nexaStatIcon]" })
export class NexaStatIcon {}

/** Below everything: room for a small chart. */
@Directive({ selector: "[nexaStatChart]" })
export class NexaStatChart {}

/**
 * A number that matters, and how it changed.
 *
 *   <nexa-stat label="Revenue" [value]="12480" [format]="{ style: 'currency', currency: 'EUR' }"
 *     [change]="12.5" helpText="since last month" />
 *   <nexa-stat label="Response time" [value]="184" unit="ms" [change]="-8" goodWhen="down" />
 */
@Component({
  selector: "nexa-stat",
  imports: [NexaSkeleton],
  host: {
    "[class]": "className()",
    role: "group",
    "[attr.aria-labelledby]": "labelId",
    "[attr.aria-busy]": "loading() ? 'true' : null",
  },
  template: `
    <div class="nexa-stat__header">
      <span class="nexa-stat__icon" aria-hidden="true"><ng-content select="[nexaStatIcon]" /></span>
      <span class="nexa-stat__label" [id]="labelId">{{ label() }}</span>
    </div>
    <div class="nexa-stat__value">
      @if (loading()) {
        <span class="nexa-stat__sr">{{ loadingText() }}</span>
        <nexa-skeleton width="60%" />
      } @else {
        {{ text() }}
        @if (unit()) {
          <span class="nexa-stat__unit">{{ unit() }}</span>
        }
      }
    </div>
    @if (info() || helpText()) {
      <div class="nexa-stat__footer">
        @if (!loading() && info(); as change) {
          <span [class]="change.className">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path [attr.d]="change.iconPath" />
            </svg>
            <span class="nexa-stat__sr">{{ change.label }}&ngsp;</span>
            {{ change.text }}
          </span>
        }
        @if (helpText()) {
          <span class="nexa-stat__help">{{ helpText() }}</span>
        }
      </div>
    }
    <div class="nexa-stat__chart"><ng-content select="[nexaStatChart]" /></div>
  `,
})
export class NexaStat {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly format = input<StatNumberFormat>();
  readonly unit = input<string>();
  readonly change = input<number | null>();
  readonly changeFormat = input<StatNumberFormat>();
  readonly helpText = input<string>();
  readonly size = input<StatSize>();
  readonly align = input<StatAlign>();
  readonly goodWhen = input<StatGoodWhen>();
  readonly changeVariant = input<StatChangeVariant>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<StatLabels>>({});

  protected readonly labelId = createId("nexa-stat");
  private readonly options = computed<StatOptions>(() => ({
    size: this.size(),
    align: this.align(),
    goodWhen: this.goodWhen(),
    changeVariant: this.changeVariant(),
  }));
  protected readonly className = computed(() => getStatClassName(this.options()));
  protected readonly text = computed(() => formatStatValue(this.value(), this.locale(), this.format()));
  protected readonly loadingText = computed(() => this.labels().loading ?? STAT_LABELS.loading);
  protected readonly info = computed(() => {
    const change = this.change();
    return change == null
      ? null
      : getStatChange(change, this.options(), {
          locale: this.locale(),
          format: this.changeFormat(),
          labels: this.labels(),
        });
  });
}

/** Stats side by side, in as many columns as fit. `--nexa-stat-min-width` sets how narrow a column may get. */
@Directive({ selector: "nexa-stat-group", host: { "[class]": "className()" } })
export class NexaStatGroup {
  readonly variant = input<StatGroupVariant>();
  protected readonly className = computed(() => getStatGroupClassName({ variant: this.variant() }));
}

/** Everything needed for stats, for one `imports` entry. */
export const NEXA_STAT = [NexaStat, NexaStatGroup, NexaStatIcon, NexaStatChart] as const;
