import { Component } from "@angular/core";
import { NexaGauge } from "@nexa-ui/angular";

@Component({
  selector: "demo-gauge-ranges",
  imports: [NexaGauge],
  template: `<nexa-gauge label="Page speed" [value]="72" [ranges]="ranges" [height]="240" />`,
})
export default class Ranges {
  readonly ranges = [
    { to: 50, label: "Poor" },
    { to: 80, label: "Fair" },
    { to: 100, label: "Good" },
  ];
}
