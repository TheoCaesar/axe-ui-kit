import { Component } from "@angular/core";
import { NexaPieChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-pie-chart-many",
  imports: [NexaPieChart],
  template: `<nexa-pie-chart label="Orders per country" [data]="countries" [maxSlices]="4" legend="right" />`,
})
export default class Many {
  readonly countries = [
    { label: "Netherlands", value: 410 },
    { label: "Germany", value: 320 },
    { label: "Belgium", value: 210 },
    { label: "Spain", value: 60 },
    { label: "Italy", value: 40 },
    { label: "Poland", value: 32 },
    { label: "Austria", value: 18 },
  ];
}
