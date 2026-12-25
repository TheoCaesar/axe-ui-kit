import { Component } from "@angular/core";
import { NexaAccountNumberInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-account-number-input-account",
  imports: [NexaAccountNumberInput],
  template: `
    <nexa-account-number-input label="Account number" type="account" digits="10" helperText="10 digits" />
  `,
})
export default class Account {}
