import { Component } from "@angular/core";
import { NexaSparkline } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-sparkline",
  imports: [NexaSparkline],
  template: `<nexa-sparkline
    style="width: 160px; height: 48px"
    [data]="[12, 14, 11, 16, 15, 19, 17, 22]"
    label="Balance this week"
    [variant]="args().variant"
    [color]="args().color"
    [goodWhen]="args().goodWhen"
    [dot]="args().dot"
  />`,
})
export default class PlaySparkline extends Play {}
