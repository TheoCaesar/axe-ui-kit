import { Component } from "@angular/core";
import { NexaRating } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-rating",
  imports: [NexaRating],
  template: `
    <nexa-rating
      [value]="3"
      [label]="args().label"
      [max]="args().max"
      [size]="args().size"
      [color]="args().color"
      [allowHalf]="args().allowHalf"
      [clearable]="args().clearable"
      [showLabel]="args().showLabel"
      [readOnly]="args().readOnly"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayRating extends Play {}
