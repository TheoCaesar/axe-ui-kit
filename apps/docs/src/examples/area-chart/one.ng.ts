import { Component } from "@angular/core";
import { NexaAreaChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-area-chart-one",
  imports: [NexaAreaChart],
  template: `<nexa-area-chart
    label="Revenue per month"
    [data]="rows"
    x="month"
    [series]="series"
    curve="smooth"
  />`,
})
export default class One {
  readonly rows = [
    { month: "Jan", revenue: 42000, costs: 29000 },
    { month: "Feb", revenue: 38500, costs: 31000 },
    { month: "Mar", revenue: 51200, costs: 30400 },
    { month: "Apr", revenue: 47800, costs: 33900 },
    { month: "May", revenue: 58300, costs: 35100 },
  ];
  readonly series = [{ key: "revenue", label: "Revenue" }];
}
