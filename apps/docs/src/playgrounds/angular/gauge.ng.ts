import { Component } from "@angular/core";
import { NexaGauge } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-gauge",
  imports: [NexaGauge],
  template: `<nexa-gauge
    label="Page speed"
    [height]="220"
    [value]="args().value"
    [shape]="args().shape"
    [variant]="args().variant"
    [caption]="args().caption"
    [showLimits]="args().showLimits"
    [showLabel]="args().showLabel"
    [color]="args().color"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayGauge extends Play {}
