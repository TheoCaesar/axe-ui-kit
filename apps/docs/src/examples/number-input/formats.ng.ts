import { Component } from "@angular/core";
import { NexaNumberInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-number-input-formats",
  imports: [NexaNumberInput],
  template: `
    <div class="demo-field">
      <nexa-number-input
        label="Price"
        locale="nl-NL"
        [format]="{ style: 'currency', currency: 'EUR' }"
        [value]="1250.5"
        step="0.5"
      />
      <nexa-number-input
        label="Discount"
        [format]="{ style: 'percent' }"
        [value]="0.15"
        step="0.05"
        min="0"
        max="1"
      />
      <nexa-number-input label="Weight" precision="1" step="0.1" [value]="72.5">
        <span nexaSuffix>kg</span>
      </nexa-number-input>
    </div>
  `,
})
export default class NumberInputFormatsDemo {}
