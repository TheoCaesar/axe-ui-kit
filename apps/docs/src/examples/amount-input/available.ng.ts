import { Component, signal } from "@angular/core";
import { NexaAmountInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-amount-input-available",
  imports: [NexaAmountInput],
  template: `
    <nexa-amount-input
      label="Amount"
      locale="en"
      available="1250"
      [currencies]="['EUR', 'USD', 'GBP']"
      [(currency)]="currency"
      [(value)]="amount"
    />
  `,
})
export default class Available {
  readonly currency = signal("EUR");
  readonly amount = signal<number | null>(1300);
}
