import { NgTemplateOutlet } from "@angular/common";
import { Component, booleanAttribute, computed, contentChild, input, output } from "@angular/core";
import {
  SPENDING_LABELS,
  cx,
  formatMoney,
  getFinanceBoxClassName,
  getSpendingRows,
  getSwatchColor,
  getTransactionIconPath,
  type ChartNumberFormat,
  type SpendingItem,
  type SpendingLabels,
  type SpendingRow,
  type TransactionLabels,
} from "@nexa-ui/core";
import { NexaDonutChart } from "../chart/charts";
import { NexaEmptyState } from "../empty-state/empty-state";
import { NexaPathIcon } from "../utils/icon";
import { NexaAmount } from "./amount";
import { NexaFinanceBox, optionalBoolean } from "./finance-base";
import { NexaCategoryIcon } from "./transaction-icon";

/**
 * Where the money went.
 *
 *   <nexa-spending-breakdown label="December" [items]="items" currency="EUR" />
 *
 * `getSpendingByCategory(transactions)` makes the list of items.
 */
@Component({
  selector: "nexa-spending-breakdown",
  imports: [NexaAmount, NexaDonutChart, NexaEmptyState, NexaPathIcon, NgTemplateOutlet],
  host: { role: "group", "[class]": "className()", "[attr.aria-label]": "label()" },
  template: `
    <ng-template #content let-row>
      <span
        class="nexa-finance-icon nexa-finance-icon--sm nexa-finance-icon--category"
        aria-hidden="true"
        [style.--nexa-category-color]="row.swatch"
      >
        @if (icon(); as custom) {
          <ng-container [ngTemplateOutlet]="custom.template" [ngTemplateOutletContext]="{ $implicit: row }" />
        } @else {
          <svg nexaPathIcon [d]="row.iconPath" />
        }
      </span>
      <span class="nexa-spending__text">
        <span class="nexa-spending__name">{{ row.label }}</span>
        <span class="nexa-spending__share">
          {{ row.shareText }}
          @if (row.change) {
            <span
              [class]="'nexa-spending__change nexa-spending__change--' + (row.change > 0 ? 'more' : 'less')"
            >
              <span aria-hidden="true">{{ row.change > 0 ? "▲" : "▼" }}</span>
              {{ row.changeText }}
              <span class="nexa-visually-hidden">{{ row.change > 0 ? texts().more : texts().less }}</span>
            </span>
          }
        </span>
      </span>
      <nexa-amount
        [value]="row.amount"
        [currency]="currency()"
        [locale]="locale()"
        [compact]="shortAmounts()"
        [uppercase]="uppercase()"
      />
    </ng-template>
    @if (rows().length === 0) {
      <nexa-empty-state size="sm" [emptyTitle]="texts().empty" />
    } @else {
      @if (chart() === "donut") {
        <nexa-donut-chart
          class="nexa-spending__donut"
          height="220"
          legend="none"
          showValues="none"
          [label]="label()"
          [locale]="locale()"
          [maxSlices]="rows().length"
          [data]="slices()"
          [format]="format()"
          [centerValue]="totalText()"
          [centerLabel]="texts().spent"
        />
      } @else {
        <div class="nexa-spending__total">
          <span>{{ texts().spent }}</span>
          <nexa-amount
            size="lg"
            [value]="spending().total"
            [currency]="currency()"
            [locale]="locale()"
            [compact]="shortAmounts()"
            [uppercase]="uppercase()"
          />
        </div>
      }
      @if (chart() === "bar") {
        <div class="nexa-spending__bar" aria-hidden="true">
          @for (row of rows(); track row.category) {
            <span [style.flex-grow]="row.share" [style.background]="row.swatch"></span>
          }
        </div>
      }
      <ul class="nexa-spending__list" role="list">
        @for (row of rows(); track row.category) {
          <li>
            @if (pressable()) {
              <button
                type="button"
                class="nexa-spending__row nexa-spending__row--pressable"
                [attr.aria-pressed]="selected() === undefined ? null : selected() === row.category"
                (click)="pressed.emit(row)"
              >
                <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: row }" />
              </button>
            } @else {
              <div class="nexa-spending__row">
                <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: row }" />
              </div>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class NexaSpendingBreakdown extends NexaFinanceBox {
  /** What was spent per category. */
  readonly items = input.required<readonly SpendingItem[]>();
  readonly currency = input.required<string>();
  /** Such as "Spending in December". */
  readonly label = input.required<string>();
  /** A ring with the total, one bar in parts, or only the list. */
  readonly chart = input<"donut" | "bar" | "none">("donut");
  /** €1.2K in place of €1,200. */
  readonly shortAmounts = input(false, { transform: booleanAttribute });
  /** Letter of a short amount: K and M, or with `false` k and m. Default: as the language writes it. */
  readonly uppercase = input(undefined, { transform: optionalBoolean });
  /** Makes every category a button. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** Category that is chosen. */
  readonly selected = input<string>();
  readonly locale = input<string>();
  readonly labels = input<Partial<SpendingLabels>>();
  /** Names of the categories. */
  readonly transactionLabels = input<Partial<TransactionLabels>>();
  readonly pressed = output<SpendingRow>();

  protected readonly icon = contentChild(NexaCategoryIcon);
  protected readonly texts = computed(() => ({ ...SPENDING_LABELS, ...this.labels() }));
  protected readonly spending = computed(() =>
    getSpendingRows(this.items(), this.currency(), this.transactionLabels()),
  );
  protected readonly rows = computed(() => {
    const percent = new Intl.NumberFormat(this.locale(), { style: "percent", maximumFractionDigits: 0 });
    return this.spending().rows.map((row) => ({
      ...row,
      swatch: getSwatchColor(row.color),
      iconPath: getTransactionIconPath(row.category),
      shareText: percent.format(row.share),
      changeText: percent.format(Math.abs(row.change ?? 0) / 100),
    }));
  });
  protected readonly slices = computed(() =>
    this.rows().map((row) => ({ label: row.label, value: row.amount, color: row.color })),
  );
  protected readonly format = computed<ChartNumberFormat>(() => ({
    style: "currency",
    currency: this.currency(),
  }));
  protected readonly totalText = computed(() =>
    formatMoney(this.spending().total, {
      currency: this.currency(),
      locale: this.locale(),
      decimals: "auto",
      compact: this.shortAmounts(),
      uppercase: this.uppercase(),
    }),
  );
  protected readonly className = computed(() =>
    cx(
      getFinanceBoxClassName("spending", { variant: this.variant(), bordered: this.bordered() }),
      `nexa-spending--${this.chart()}`,
    ),
  );
}
export const NEXA_SPENDING_BREAKDOWN = [NexaSpendingBreakdown, NexaCategoryIcon] as const;
