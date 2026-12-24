import { Component } from "@angular/core";
import { NexaLineChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-line-chart-dates",
  imports: [NexaLineChart],
  template: `<nexa-line-chart
    label="Visitors"
    [data]="rows"
    x="day"
    xScale="time"
    [series]="series"
    curve="smooth"
    dots
  />`,
})
export default class Dates {
  readonly rows = [
    { day: "2026-09-01", visitors: 310 },
    { day: "2026-09-08", visitors: 342 },
    { day: "2026-09-22", visitors: 401 },
    { day: "2026-10-13", visitors: 388 },
    { day: "2026-11-03", visitors: 460 },
    { day: "2026-11-30", visitors: 512 },
  ];
  readonly series = [{ key: "visitors", label: "Visitors" }];
}
