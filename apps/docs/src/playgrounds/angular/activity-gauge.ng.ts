import { Component } from "@angular/core";
import { NexaActivityGauge } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-activity-gauge",
  imports: [NexaActivityGauge],
  template: `<nexa-activity-gauge
    label="Activity today"
    [data]="rings"
    [centerValue]="args().centerValue"
    [centerLabel]="args().centerLabel"
    [thickness]="args().thickness"
    [legend]="args().legend"
    [showLabel]="args().showLabel"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayActivityGauge extends Play {
  readonly rings = [
    { label: "Move", value: 420, max: 500 },
    { label: "Exercise", value: 24, max: 30 },
    { label: "Stand", value: 7, max: 12 },
  ];
}
