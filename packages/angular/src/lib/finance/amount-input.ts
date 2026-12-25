import { Component, computed, input, model, viewChild } from "@angular/core";
import {
  formatMoney,
  getCurrencyDecimals,
  getCurrencyOptions,
  getCurrencySymbol,
  type CurrencyGroup,
} from "@nexa-ui/core";
import { NexaOption } from "../listbox/listbox";
import { NexaNumberInput } from "../number-input/number-input";
import { NexaSelect, NexaSelectValue } from "../select/select";
import { optionalNumber } from "../utils/floating";
import { INNER_FIELD, NexaWrappedField } from "./finance-base";
import { NexaFlag } from "./flag";

/**
 * A field for an amount of money.
 *
 *   <nexa-amount-input label="Amount" currency="EUR" [(value)]="amount" />
 *   <nexa-amount-input label="Amount" [currencies]="['EUR', 'USD']" [(currency)]="currency" [available]="1250" />
 */
@Component({
  selector: "nexa-amount-input",
  imports: [NexaFlag, NexaNumberInput, NexaOption, NexaSelect, NexaSelectValue],
  host: { class: "nexa-amount-input" },
  template: `
    <nexa-number-input
      ${INNER_FIELD}
      [helperText]="helperText() ?? left()"
      buttons="none"
      [invalid]="isInvalid() || tooMuch()"
      [errorText]="(isInvalid() && errorText()) || (tooMuch() ? tooMuchText() : errorText())"
      [placeholder]="placeholder()"
      [ariaDescribedBy]="ariaDescribedBy()"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [locale]="locale()"
      [precision]="decimals()"
      [value]="value()"
      (valueChange)="change($event)"
    >
      <span nexaPrefix>{{ symbol() }}</span>
      @if (currencies()) {
        <nexa-select
          nexaSuffix
          class="nexa-amount-input__currency"
          [ariaLabel]="currencyLabel()"
          [options]="options()"
          [size]="size()"
          [disabled]="isDisabled()"
          [readOnly]="readOnly()"
          [matchTriggerWidth]="false"
          placement="bottom-end"
          [value]="currency()"
          (valueChange)="$event && currency.set($event)"
        >
          <ng-template nexaSelectValue let-chosen>
            <span class="nexa-currency">
              <nexa-flag size="sm" [country]="chosen[0].country" />
              <span class="nexa-currency__code">{{ chosen[0].value }}</span>
            </span>
          </ng-template>
          <ng-template nexaOption let-option>
            <span class="nexa-currency">
              <nexa-flag [country]="option.country" />
              <span class="nexa-currency__code">{{ option.value }}</span>
              <span class="nexa-currency__name">{{ option.description }}</span>
            </span>
          </ng-template>
        </nexa-select>
      }
    </nexa-number-input>
  `,
})
export class NexaAmountInput extends NexaWrappedField {
  /** ISO code, such as "EUR". Decides the sign and the decimals. Supports `[(currency)]`. */
  readonly currency = model("EUR");
  /** Lets people choose one of these in the field. */
  readonly currencies = input<readonly string[]>();
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  readonly groupCurrencies = input<CurrencyGroup>();
  /** What can be spent. Shown below the field, and more than this is an error. */
  readonly available = input(undefined, { transform: optionalNumber });
  /** Text before that amount. */
  readonly availableLabel = input("Available");
  /** Shown when more is filled in than is available. */
  readonly tooMuchText = input("This is more than you have.");
  /** Name of the currency list for screen readers. */
  readonly currencyLabel = input("Currency");
  readonly min = input(0, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  /** How much an arrow key adds. */
  readonly step = input(undefined, { transform: optionalNumber });
  readonly locale = input<string>();
  /** The amount, or null when empty. Supports `[(value)]`. */
  readonly value = model<number | null>(null);

  private readonly inner = viewChild.required(NexaNumberInput);
  protected readonly decimals = computed(() => getCurrencyDecimals(this.currency()));
  protected readonly symbol = computed(() => getCurrencySymbol(this.currency(), this.locale()));
  protected readonly options = computed(() =>
    getCurrencyOptions(this.currencies() ?? [], this.locale(), { groupBy: this.groupCurrencies() }),
  );
  protected readonly tooMuch = computed(() => {
    const [value, available] = [this.value(), this.available()];
    return available !== undefined && value !== null && value > available;
  });
  protected readonly left = computed(() => {
    const available = this.available();
    if (available === undefined) return undefined;
    return `${this.availableLabel()}: ${formatMoney(available, { currency: this.currency(), locale: this.locale() })}`;
  });

  focus(): void {
    this.inner().focus();
  }
  writeValue(value: unknown): void {
    this.value.set(value == null || value === "" ? null : Number(value));
  }
  protected change(value: number | null): void {
    this.value.set(value);
    this.onChange(value);
  }
}
