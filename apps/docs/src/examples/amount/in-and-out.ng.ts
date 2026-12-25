import { Component } from "@angular/core";
import { NexaAmount } from "@nexa-ui/angular";

@Component({
  selector: "demo-amount-in-and-out",
  imports: [NexaAmount],
  template: `
    <div class="demo-stack">
      <nexa-amount value="3150" currency="EUR" locale="en" sign="always" color="income" />
      <nexa-amount value="-42.8" currency="EUR" locale="en" sign="always" color="income" />
      <nexa-amount value="-129" currency="EUR" locale="en" sign="always" crossed />
    </div>
  `,
})
export default class InAndOut {}
