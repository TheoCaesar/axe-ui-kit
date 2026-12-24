import { Component } from "@angular/core";
import { NexaGauge } from "@nexa-ui/angular";

@Component({
  selector: "demo-gauge-target",
  imports: [NexaGauge],
  template: `<nexa-gauge
    label="Sales this month"
    [value]="6400"
    [max]="10000"
    [target]="8000"
    [format]="euros"
    caption="Sales"
    shape="half"
    [height]="200"
  />`,
})
export default class Target {
  readonly euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
}
