import { Component, booleanAttribute, computed, input, model, output, signal } from "@angular/core";
import {
  LOAN_LABELS,
  LOAN_LIMITS,
  LOAN_TYPES,
  LOAN_VALUE,
  calculateLoan,
  formatMoney,
  formatRate,
  formatTerm,
  getFinanceBoxClassName,
  getLoanColumns,
  getLoanYears,
  type ChartNumberFormat,
  type ChartSeriesInput,
  type Loan,
  type LoanLabels,
  type LoanLimits,
  type LoanRow,
  type LoanType,
  type LoanValue,
} from "@nexa-ui/core";
import { NexaColumnChart } from "../chart/charts";
import { NexaCollapsible } from "../collapsible/collapsible";
import { NexaDataTable } from "../data-table/data-table";
import { NexaSlider } from "../slider/slider";
import { NEXA_TOGGLE_GROUP } from "../toggle-group/toggle-group";
import { NexaAmount } from "./amount";
import { NexaFinanceBox } from "./finance-base";

/**
 * What a loan costs, with a table of all repayments.
 *
 *   <nexa-loan-calculator currency="EUR" [(value)]="loan" />
 *
 * What you put inside comes below the result, such as a button to ask for this loan.
 */
@Component({
  selector: "nexa-loan-calculator",
  imports: [NexaAmount, NexaCollapsible, NexaColumnChart, NexaDataTable, NexaSlider, ...NEXA_TOGGLE_GROUP],
  host: { role: "group", "[class]": "className()", "[attr.aria-label]": "texts().title" },
  template: `
    <div class="nexa-loan__top">
      <div class="nexa-loan__fields">
        <nexa-slider
          showValue
          [label]="texts().amount"
          [formatValue]="money()"
          [min]="range().minAmount"
          [max]="range().maxAmount"
          [step]="range().amountStep"
          [value]="value().amount"
          (valueChange)="change({ amount: $event })"
        />
        <nexa-slider
          showValue
          [label]="texts().term"
          [formatValue]="term()"
          [min]="range().minMonths"
          [max]="range().maxMonths"
          [step]="range().monthStep"
          [value]="value().months"
          (valueChange)="change({ months: $event })"
        />
        @if (fixedRate()) {
          <div class="nexa-loan__rate">
            <span>{{ texts().rate }}</span>
            <strong>{{ rate()(value().rate) }}</strong>
          </div>
        } @else {
          <nexa-slider
            showValue
            [label]="texts().rate"
            [formatValue]="rate()"
            [min]="range().minRate"
            [max]="range().maxRate"
            [step]="range().rateStep"
            [value]="value().rate"
            (valueChange)="change({ rate: $event })"
          />
        }
        @if (!hideType()) {
          <nexa-toggle-group
            selection="single"
            size="sm"
            [allowEmpty]="false"
            [attr.aria-label]="texts().type"
            [value]="chosenType()"
            (valueChange)="setType($event[0])"
          >
            @for (one of types; track one) {
              <button nexaToggleItem [value]="one">{{ texts().types[one] }}</button>
            }
          </nexa-toggle-group>
        }
      </div>
      <div class="nexa-loan__result" role="status">
        <span class="nexa-loan__caption">{{
          value().type === "linear" ? texts().firstPayment : texts().payment
        }}</span>
        <nexa-amount
          size="xl"
          smallCents
          [value]="loan().payment"
          [currency]="currency()"
          [locale]="locale()"
        />
        <dl class="nexa-loan__sums">
          <div>
            <dt>{{ texts().interest }}</dt>
            <dd><nexa-amount [value]="loan().interest" [currency]="currency()" [locale]="locale()" /></dd>
          </div>
          <div>
            <dt>{{ texts().total }}</dt>
            <dd><nexa-amount [value]="loan().total" [currency]="currency()" [locale]="locale()" /></dd>
          </div>
        </dl>
        <ng-content />
      </div>
    </div>
    @if (!hideChart()) {
      <nexa-column-chart
        showLabel
        height="220"
        x="period"
        stack="stacked"
        [label]="texts().chart"
        [locale]="locale()"
        [data]="chartData()"
        [series]="series()"
        [format]="chartFormat()"
      />
    }
    @if (!hideSchedule()) {
      <nexa-collapsible variant="plain" [label]="texts().showSchedule" [openLabel]="texts().hideSchedule">
        <div class="nexa-loan__schedule">
          <nexa-toggle-group
            selection="single"
            size="sm"
            [allowEmpty]="false"
            [attr.aria-label]="texts().schedule"
            [value]="chosenPer()"
            (valueChange)="per.set($event[0] === 'month' ? 'month' : 'year')"
          >
            <button nexaToggleItem value="year">{{ texts().perYear }}</button>
            <button nexaToggleItem value="month">{{ texts().perMonth }}</button>
          </nexa-toggle-group>
          <!-- A new table for each, so it begins at page 1 again. -->
          @for (one of chosenPer(); track one) {
            <nexa-data-table
              size="sm"
              showExport
              exportName="repayments.csv"
              [ariaLabel]="texts().schedule"
              [locale]="locale()"
              [data]="one === 'year' ? years() : loan().rows"
              [columns]="columns()"
              [getRowId]="getRowId"
              [sortable]="false"
              [pagination]="one === 'month'"
              [state]="{ pageSize: 10 }"
            />
          }
        </div>
      </nexa-collapsible>
    }
    <p class="nexa-loan__note">{{ texts().note }}</p>
  `,
})
export class NexaLoanCalculator extends NexaFinanceBox {
  readonly currency = input.required<string>();
  /** Supports `[(value)]`. */
  readonly value = model<LoanValue>(LOAN_VALUE);
  /** The calculated loan, after every change. */
  readonly calculated = output<Loan>();
  /** What people can choose. */
  readonly limits = input<Partial<LoanLimits>>();
  /** The rate is yours to decide, not theirs: it is only shown. */
  readonly fixedRate = input(false, { transform: booleanAttribute });
  /** No choice between the two ways to repay. */
  readonly hideType = input(false, { transform: booleanAttribute });
  readonly hideChart = input(false, { transform: booleanAttribute });
  readonly hideSchedule = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<LoanLabels>>();

  protected readonly types = LOAN_TYPES;
  protected readonly per = signal<"year" | "month">("year");
  protected readonly chosenPer = computed(() => [this.per()]);
  protected readonly chosenType = computed(() => [this.value().type as string]);
  protected readonly texts = computed(() => ({ ...LOAN_LABELS, ...this.labels() }));
  protected readonly range = computed(() => ({ ...LOAN_LIMITS, ...this.limits() }));
  protected readonly loan = computed(() => calculateLoan({ ...this.value(), currency: this.currency() }));
  protected readonly years = computed(() => getLoanYears(this.loan(), this.currency()));
  protected readonly columns = computed(() =>
    getLoanColumns(this.per(), this.currency(), this.locale(), this.labels()),
  );
  protected readonly chartData = computed(() =>
    this.years().map((row) => ({ ...row, period: String(row.period) })),
  );
  protected readonly series = computed<ChartSeriesInput[]>(() => [
    { key: "principal", label: this.texts().principal, color: 1 },
    { key: "interest", label: this.texts().interestPart, color: 2 },
  ]);
  protected readonly chartFormat = computed<ChartNumberFormat>(() => ({
    style: "currency",
    currency: this.currency(),
    maximumFractionDigits: 0,
  }));
  protected readonly money = computed(() => {
    const format = { currency: this.currency(), locale: this.locale(), decimals: "auto" } as const;
    return (value: number) => formatMoney(value, format);
  });
  protected readonly term = computed(() => {
    const locale = this.locale();
    return (value: number) => formatTerm(value, locale);
  });
  protected readonly rate = computed(() => {
    const locale = this.locale();
    return (value: number) => formatRate(value, locale);
  });
  protected readonly className = computed(() =>
    getFinanceBoxClassName("loan", { variant: this.variant(), bordered: this.bordered() }),
  );
  protected readonly getRowId = (row: LoanRow) => String(row.period);

  protected setType(type: string | undefined): void {
    if (type) this.change({ type: type as LoanType });
  }
  protected change(next: Partial<LoanValue>): void {
    const value = { ...this.value(), ...next };
    this.value.set(value);
    this.calculated.emit(calculateLoan({ ...value, currency: this.currency() }));
  }
}
