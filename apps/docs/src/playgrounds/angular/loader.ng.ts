import { Component } from "@angular/core";
import { NexaLoader } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-loader",
  imports: [NexaLoader],
  template: `
    <nexa-loader
      [variant]="args().variant"
      [size]="args().size"
      [color]="args().color"
      [label]="args().label"
      [showLabel]="args().showLabel"
    />
  `,
})
export default class PlayLoader extends Play {}
