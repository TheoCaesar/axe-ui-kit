import { Component } from "@angular/core";
import { NexaPieChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-pie-chart",
  imports: [NexaPieChart],
  template: `<nexa-pie-chart
    label="Where visitors come from"
    [data]="traffic"
    [showValues]="args().showValues"
    [legend]="args().legend"
    [patterns]="args().patterns"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayPieChart extends Play {
  readonly traffic = [
    { label: "Search", value: 5120 },
    { label: "Social media", value: 2840 },
    { label: "Direct", value: 1960 },
    { label: "Email", value: 1130 },
  ];
}
