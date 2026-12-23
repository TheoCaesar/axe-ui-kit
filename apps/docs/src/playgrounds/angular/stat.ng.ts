import { Component } from "@angular/core";
import { NexaStat } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-stat",
  imports: [NexaStat],
  template: `
    <nexa-stat
      style="min-width: 200px"
      [label]="args().label"
      [value]="args().value"
      [change]="args().change"
      [helpText]="args().helpText"
      [size]="args().size"
      [align]="args().align"
      [goodWhen]="args().goodWhen"
      [changeVariant]="args().changeVariant"
      [loading]="args().loading"
    />
  `,
})
export default class PlayStat extends Play {}
