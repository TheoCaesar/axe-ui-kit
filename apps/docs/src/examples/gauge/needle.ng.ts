import { Component } from "@angular/core";
import { NexaGauge } from "@nexa-ui/angular";

@Component({
  selector: "demo-gauge-needle",
  imports: [NexaGauge],
  template: `<nexa-gauge
    label="Server load"
    [value]="64"
    [ranges]="ranges"
    variant="needle"
    shape="half"
    [height]="220"
  />`,
})
export default class Needle {
  readonly ranges = [
    { to: 50, label: "Low", color: "success" },
    { to: 80, label: "Busy", color: "warning" },
    { to: 100, label: "Full", color: "danger" },
  ];
}
