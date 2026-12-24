import { Component } from "@angular/core";
import { NexaLineChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-line-chart-missing",
  imports: [NexaLineChart],
  template: `<nexa-line-chart
    label="Temperature"
    [data]="rows"
    x="time"
    [series]="series"
    [format]="celsius"
    dots
  />`,
})
export default class Missing {
  readonly rows = [
    { time: "8:00", temperature: 21.4 },
    { time: "9:00", temperature: 21.9 },
    { time: "10:00", temperature: 22.6 },
    { time: "11:00", temperature: null },
    { time: "12:00", temperature: 23.8 },
    { time: "13:00", temperature: 23.1 },
  ];
  readonly series = [{ key: "temperature", label: "Temperature" }];
  readonly celsius = { style: "unit", unit: "celsius" } as const;
}
