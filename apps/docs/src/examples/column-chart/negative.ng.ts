import { Component } from "@angular/core";
import { NexaColumnChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-column-chart-negative",
  imports: [NexaColumnChart],
  template: `<nexa-column-chart
    label="Growth per quarter"
    [data]="rows"
    x="quarter"
    [series]="series"
    showValues
  />`,
})
export default class Negative {
  readonly rows = [
    { quarter: "Q1", change: 4.2 },
    { quarter: "Q2", change: -1.8 },
    { quarter: "Q3", change: 2.6 },
    { quarter: "Q4", change: -3.1 },
  ];
  readonly series = [{ key: "change", label: "Growth in %" }];
}
