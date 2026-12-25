import { Component, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import {
  AMOUNT_HIDDEN_LABEL,
  getAmountView,
  type AmountColor,
  type AmountSize,
  type MoneyFormat,
  type MoneySign,
} from "@nexa-ui/core";

import { optionalBoolean } from "./finance-base";

/**
 * An amount of money, written the way people do in that language.
 *
 *   <nexa-amount [value]="-12.5" currency="EUR" sign="always" color="income" />
 */
@Component({
  selector: "nexa-amount",
  host: { "[class]": "view().className" },
  template: `<span aria-hidden="true" class="nexa-amount__shown">
      @for (part of view().parts; track $index) {
        <span [class]="'nexa-amount__' + part.type">{{ part.text }}</span>
      }</span
    ><span class="nexa-visually-hidden">{{ view().text }}</span>`,
})
export class NexaAmount {
  /** In the main unit: 12.5 is €12.50. */
  readonly value = input.required({ transform: numberAttribute });
  /** ISO code, such as "EUR". */
  readonly currency = input.required<string>();
  readonly locale = input<string>();
  readonly sign = input<MoneySign>();
  readonly decimals = input<MoneyFormat["decimals"]>();
  /** "€1.2M" */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Letter of a short amount: K and M, or with `false` k and m. Default: as the language writes it. */
  readonly uppercase = input(undefined, { transform: optionalBoolean });
  readonly currencyDisplay = input<MoneyFormat["currencyDisplay"]>();
  readonly size = input<AmountSize>();
  readonly color = input<AmountColor>();
  /** Small cents and a small sign, for a large amount. */
  readonly smallCents = input(false, { transform: booleanAttribute });
  /** Dots in place of the number. */
  readonly hideAmount = input(false, { transform: booleanAttribute });
  /** Read by screen readers in place of an amount that is hidden. */
  readonly hiddenLabel = input(AMOUNT_HIDDEN_LABEL);
  /** A line through it, for a payment that didn't go through. */
  readonly crossed = input(false, { transform: booleanAttribute });

  protected readonly view = computed(() =>
    getAmountView(
      this.value(),
      {
        currency: this.currency(),
        locale: this.locale(),
        sign: this.sign(),
        decimals: this.decimals(),
        compact: this.compact(),
        uppercase: this.uppercase(),
        currencyDisplay: this.currencyDisplay(),
      },
      {
        size: this.size(),
        color: this.color(),
        smallCents: this.smallCents(),
        hidden: this.hideAmount(),
        crossed: this.crossed(),
      },
      this.hiddenLabel(),
    ),
  );
}
