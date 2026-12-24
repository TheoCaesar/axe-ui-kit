import { Component } from "@angular/core";
import { NexaWaterfallChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-waterfall-chart",
  imports: [NexaWaterfallChart],
  template: `<nexa-waterfall-chart
    label="From income to profit"
    [data]="steps"
    [showValues]="args().showValues"
    [goodWhen]="args().goodWhen"
    [patterns]="args().patterns"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayWaterfallChart extends Play {
  readonly steps = [
    { label: "Sales", value: 90 },
    { label: "Services", value: 24 },
    { label: "Income", total: true },
    { label: "Salaries", value: -46 },
    { label: "Rent", value: -12 },
    { label: "Profit", total: true },
  ];
}
