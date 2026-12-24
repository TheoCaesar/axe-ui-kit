import { Component } from "@angular/core";
import { NexaLineChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-line-chart-target",
  imports: [NexaLineChart],
  template: `<nexa-line-chart
    label="Money per month"
    [data]="rows"
    x="month"
    [series]="series"
    [format]="euros"
    [references]="target"
    endLabels
  />`,
})
export default class Target {
  readonly rows = [
    { month: "Jan", revenue: 42000, costs: 29000 },
    { month: "Feb", revenue: 38500, costs: 31000 },
    { month: "Mar", revenue: 51200, costs: 30400 },
    { month: "Apr", revenue: 47800, costs: 33900 },
    { month: "May", revenue: 58300, costs: 35100 },
  ];
  readonly series = [
    { key: "revenue", label: "Revenue" },
    { key: "costs", label: "Costs" },
  ];
  readonly target = [{ value: 55000, label: "Target" }];
  readonly euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
}
