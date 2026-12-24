import { Component } from "@angular/core";
import { NexaBulletChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-bullet-chart",
  imports: [NexaBulletChart],
  template: `<nexa-bullet-chart
    label="Goals this quarter"
    [data]="goals"
    [rangeLabels]="rangeLabels"
    [height]="200"
    [color]="args().color"
    [showValues]="args().showValues"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayBulletChart extends Play {
  readonly goals = [
    { label: "Revenue", value: 268, target: 250, ranges: [150, 225, 300] },
    { label: "Profit", value: 84, target: 95, ranges: [60, 90, 120] },
    { label: "New customers", value: 172, target: 200, ranges: [100, 175, 250] },
  ];
  readonly rangeLabels = ["Poor", "Fair", "Good"];
}
