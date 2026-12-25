import { Component } from "@angular/core";
import { NEXA_INPUT_GROUP, NexaInput, NexaSelect } from "@nexa-ui/angular";

@Component({
  selector: "demo-input-group-dropdown",
  imports: [...NEXA_INPUT_GROUP, NexaInput, NexaSelect],
  template: `
    <nexa-input-group label="Price" helperText="Without tax">
      <nexa-input inputmode="decimal" placeholder="0.00" />
      <nexa-select ariaLabel="Currency" [options]="currencies" value="eur" />
    </nexa-input-group>
  `,
})
export default class InputGroupDropdownDemo {
  readonly currencies = [
    { value: "eur", label: "EUR" },
    { value: "usd", label: "USD" },
  ];
}
