import { Component } from "@angular/core";
import { NexaAccountCard, NexaButton, NexaSparkline } from "@nexa-ui/angular";
import { ACCOUNTS } from "../finance-data";

@Component({
  selector: "demo-account-card-chart",
  imports: [NexaAccountCard, NexaButton, NexaSparkline],
  template: `
    <nexa-account-card [account]="account" locale="en" variant="elevated">
      <nexa-sparkline nexaAccountChart variant="area" [data]="[1900, 2100, 1800, 2050, 2480]" />
      <button nexaButton size="sm">Transfer</button>
      <button nexaButton size="sm" variant="secondary">Statement</button>
    </nexa-account-card>
  `,
})
export default class Chart {
  readonly account = ACCOUNTS[0]!;
}
