import { Component } from "@angular/core";
import { NEXA_CARD, NexaAnimatedNumber } from "@nexa-ui/angular";

@Component({
  selector: "demo-animated-number-facts",
  imports: [NEXA_CARD, NexaAnimatedNumber],
  template: `
    <div class="demo-cards">
      <nexa-card>
        <nexa-card-body>
          <nexa-animated-number [value]="8200" suffix="+" locale="en" style="font-size: 1.75rem" />
          <div>happy guests</div>
        </nexa-card-body>
      </nexa-card>
      <nexa-card>
        <nexa-card-body>
          <nexa-animated-number [value]="49500" [format]="euro" locale="en" style="font-size: 1.75rem" />
          <div>for the food bank</div>
        </nexa-card-body>
      </nexa-card>
    </div>
  `,
})
export default class Facts {
  readonly euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
}
