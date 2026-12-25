import { Component, signal } from "@angular/core";
import { NexaAccountNumberInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-account-number-input-countries",
  imports: [NexaAccountNumberInput],
  template: `
    <nexa-account-number-input
      label="IBAN"
      helperText="In the Netherlands, Belgium or Germany"
      [countries]="['NL', 'BE', 'DE']"
      [(value)]="iban"
    />
  `,
})
export default class Countries {
  readonly iban = signal("GB29NWBK60161331926819");
}
