import { Component } from "@angular/core";
import { NexaDonutChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-donut-chart-right",
  imports: [NexaDonutChart],
  template: `<nexa-donut-chart label="Where visitors come from" [data]="traffic" legend="right" />`,
})
export default class Right {
  readonly traffic = [
    { label: "Search", value: 5120 },
    { label: "Social media", value: 2840 },
    { label: "Direct", value: 1960 },
    { label: "Email", value: 1130 },
  ];
}
