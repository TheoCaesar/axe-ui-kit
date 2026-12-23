import { Component, signal } from "@angular/core";
import { NexaSlider } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-slider",
  imports: [NexaSlider],
  template: `
    <div class="demo-field">
      <nexa-slider
        [(value)]="value"
        [label]="args().label"
        [step]="args().step"
        [color]="args().color"
        [size]="args().size"
        [track]="args().track"
        [bubble]="args().bubble"
        [marks]="args().marks"
        [showValue]="args().showValue"
        [disabled]="args().disabled"
      />
    </div>
  `,
})
export default class PlaySlider extends Play {
  readonly value = signal<number | number[]>(40);
}
