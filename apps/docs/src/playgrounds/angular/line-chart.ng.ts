import { Component } from "@angular/core";
import { NexaLineChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-line-chart",
  imports: [NexaLineChart],
  template: `<nexa-line-chart
    label="Money per month"
    [data]="rows"
    x="month"
    [series]="series"
    [curve]="args().curve"
    [dots]="args().dots"
    [endLabels]="args().endLabels"
    [patterns]="args().patterns"
    [grid]="args().grid"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayLineChart extends Play {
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
}
