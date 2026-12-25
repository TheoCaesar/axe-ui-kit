import { Component } from "@angular/core";
import { NexaAmount } from "@nexa-ui/angular";

@Component({
  selector: "demo-amount-short",
  imports: [NexaAmount],
  template: `
    <div class="demo-stack">
      <nexa-amount value="1250000" currency="EUR" locale="en" size="lg" compact uppercase />
      <nexa-amount value="3400" currency="EUR" locale="en" size="lg" compact [uppercase]="false" />
    </div>
  `,
})
export default class Short {}
