import { Component } from "@angular/core";
import { NexaSpinner } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-spinner",
  imports: [NexaSpinner],
  template: `
    <nexa-spinner
      [label]="args().label"
      [size]="args().size"
      [color]="args().color"
      [thickness]="args().thickness"
      [speed]="args().speed"
    />
  `,
})
export default class PlaySpinner extends Play {}
