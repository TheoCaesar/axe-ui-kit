import { Component, computed, input, model, output } from "@angular/core";
import {
  EXCHANGE_LABELS,
  TRANSACTION_ICON_PATHS,
  formatMoney,
  getExchangeRate,
  getFinanceBoxClassName,
  roundMoney,
  type CurrencyGroup,
  type ExchangeLabels,
  type ExchangeRates,
  type ExchangeResult,
  type ExchangeValue,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaPathIcon } from "../utils/icon";
import { NexaAmountInput } from "./amount-input";
import { NexaFinanceBox } from "./finance-base";

/**
 * From one currency to another. People can fill in either side.
 *
 *   <nexa-exchange-converter [rates]="{ EUR: 1, USD: 1.08, GBP: 0.85 }" [(value)]="exchange" />
 *
 * What you put inside comes below it.
 */
@Component({
  selector: "nexa-exchange-converter",
  imports: [NexaAmountInput, NexaButton, NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    <nexa-amount-input
      fullWidth
      [label]="texts().from"
      [locale]="locale()"
      [currencies]="codes()"
      [groupCurrencies]="groupCurrencies()"
      [currency]="now().from"
      (currencyChange)="setFrom($event)"
      [value]="now().amount"
      (valueChange)="change({ amount: $event })"
    />
    <button
      nexaButton
      class="nexa-exchange__swap"
      variant="secondary"
      iconOnly
      type="button"
      [attr.aria-label]="texts().swap"
      (click)="change({ from: now().to, to: now().from })"
    >
      <svg nexaPathIcon [d]="swapPath" />
    </button>
    <nexa-amount-input
      fullWidth
      [label]="texts().to"
      [locale]="locale()"
      [currencies]="codes()"
      [groupCurrencies]="groupCurrencies()"
      [currency]="now().to"
      (currencyChange)="setTo($event)"
      [disabled]="now().rate === null"
      [value]="now().result"
      (valueChange)="setResult($event)"
    />
    <div class="nexa-exchange__info" role="status">
      <span>{{ rateText() }}</span>
      @if (now().fee > 0) {
        <span>{{ texts().fee }}: {{ feeText() }}</span>
      }
      @if (updated()) {
        <span>{{ texts().updated }} {{ updated() }}</span>
      }
    </div>
    <ng-content />
  `,
})
export class NexaExchangeConverter extends NexaFinanceBox {
  /** What one unit of the same currency is worth in all others: `{ EUR: 1, USD: 1.08 }`. */
  readonly rates = input.required<ExchangeRates>();
  /** Which can be chosen. Default: all that have a rate. */
  readonly currencies = input<readonly string[]>();
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  readonly groupCurrencies = input<CurrencyGroup>();
  /** Supports `[(value)]`. */
  readonly value = model<ExchangeValue>();
  /** The value with the result, the rate and the fee, after every change. */
  readonly calculated = output<ExchangeResult>();
  /** Costs, in the currency that goes in. They are taken off before the exchange. */
  readonly getFee = input<(amount: number, from: string, to: string) => number>();
  /** When the rates were made, such as "today, 09:30". */
  readonly updated = input<string>();
  readonly locale = input<string>();
  readonly labels = input<Partial<ExchangeLabels>>();

  protected readonly swapPath = TRANSACTION_ICON_PATHS.transfer;
  protected readonly texts = computed(() => ({ ...EXCHANGE_LABELS, ...this.labels() }));
  protected readonly codes = computed(() => this.currencies() ?? Object.keys(this.rates()));
  protected readonly className = computed(() =>
    getFinanceBoxClassName("exchange", { variant: this.variant(), bordered: this.bordered() }),
  );
  protected readonly now = computed(() =>
    this.calculate(
      this.value() ?? { amount: 100, from: this.codes()[0] ?? "EUR", to: this.codes()[1] ?? "USD" },
    ),
  );
  protected readonly rateText = computed(() => {
    const { from, to, rate } = this.now();
    if (rate === null) return this.texts().noRate;
    const locale = this.locale();
    const one = formatMoney(1, { currency: from, locale, decimals: "auto" });
    return `${one} = ${formatMoney(rate, { currency: to, locale, decimals: 4 })}`;
  });
  protected readonly feeText = computed(() =>
    formatMoney(this.now().fee, { currency: this.now().from, locale: this.locale() }),
  );

  private calculate(value: ExchangeValue): ExchangeResult {
    const { amount, from, to } = value;
    const rate = getExchangeRate(this.rates(), from, to);
    const fee = amount ? (this.getFee()?.(amount, from, to) ?? 0) : 0;
    const result = amount === null || rate === null ? null : roundMoney(Math.max(0, amount - fee) * rate, to);
    return { ...value, rate, fee, result };
  }
  protected change(next: Partial<ExchangeValue>): void {
    const { amount, from, to } = this.now();
    const value = { amount, from, to, ...next };
    this.value.set(value);
    this.calculated.emit(this.calculate(value));
  }
  protected setFrom(next: string): void {
    this.change(next === this.now().to ? { from: next, to: this.now().from } : { from: next });
  }
  protected setTo(next: string): void {
    this.change(next === this.now().from ? { from: this.now().to, to: next } : { to: next });
  }
  protected setResult(result: number | null): void {
    const { from, to, rate } = this.now();
    if (!rate) return;
    // The fee depends on what goes in, so look for the amount that gives this result.
    const net = result === null ? null : result / rate;
    const getFee = this.getFee();
    let amount = net;
    if (net !== null && getFee) for (let i = 0; i < 8; i++) amount = net + getFee(amount!, from, to);
    this.change({ amount: amount === null ? null : roundMoney(amount, from) });
  }
}
