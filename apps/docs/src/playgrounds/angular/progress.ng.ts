import { Component } from "@angular/core";
import { NexaProgress } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-progress",
  imports: [NexaProgress],
  template: `
    <div class="demo-field">
      <nexa-progress
        [label]="args().label"
        [value]="args().value"
        [color]="args().color"
        [size]="args().size"
        [showValue]="args().showValue"
        [valuePosition]="args().valuePosition"
        [striped]="args().striped"
        [animated]="args().animated"
      />
    </div>
  `,
})
export default class PlayProgress extends Play {}
