import { Component } from "@angular/core";
import { NexaActivityGauge } from "@nexa-ui/angular";

@Component({
  selector: "demo-activity-gauge-one",
  imports: [NexaActivityGauge],
  template: `<nexa-activity-gauge
    label="Storage"
    [data]="rings"
    centerValue="38 GB"
    centerLabel="of 50 GB"
    [height]="200"
  />`,
})
export default class One {
  readonly rings = [{ label: "Storage", value: 38, max: 50, color: "primary" }];
}
