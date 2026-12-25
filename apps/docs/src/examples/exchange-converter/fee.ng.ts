import { Component } from "@angular/core";
import { NexaExchangeConverter } from "@nexa-ui/angular";
import { RATES } from "../finance-data";

@Component({
  selector: "demo-exchange-converter-fee",
  imports: [NexaExchangeConverter],
  template: `
    <nexa-exchange-converter [rates]="rates" locale="en" updated="24 December, 09:30" [getFee]="getFee" />
  `,
})
export default class Fee {
  readonly rates = RATES;
  readonly getFee = (amount: number) => Math.max(1, amount * 0.005);
}
