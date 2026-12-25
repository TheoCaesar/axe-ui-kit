import { Component, signal } from "@angular/core";
import { NexaCurrencyPicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-currency-picker-few",
  imports: [NexaCurrencyPicker],
  template: `
    <nexa-currency-picker
      label="Pay in"
      locale="en"
      [currencies]="['EUR', 'USD', 'GBP']"
      [(value)]="currency"
    />
  `,
})
export default class Few {
  readonly currency = signal<string | null>("EUR");
}
