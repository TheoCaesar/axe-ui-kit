import { Component } from "@angular/core";
import { NexaAccountPicker } from "@nexa-ui/angular";
import { ACCOUNTS } from "../finance-data";

@Component({
  selector: "demo-account-picker-enough",
  imports: [NexaAccountPicker],
  template: ` <nexa-account-picker label="From" locale="en" [accounts]="accounts" amount="1000" /> `,
})
export default class Enough {
  readonly accounts = ACCOUNTS;
}
