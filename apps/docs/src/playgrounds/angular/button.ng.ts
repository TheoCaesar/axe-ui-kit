import { Component } from "@angular/core";
import { NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-button",
  imports: [NexaButton],
  template: `
    <button
      nexaButton
      [variant]="args().variant"
      [color]="args().color"
      [size]="args().size"
      [loading]="args().loading"
      [disabled]="args().disabled"
      [fullWidth]="args().fullWidth"
    >
      {{ args().label }}
    </button>
  `,
})
export default class PlayButton extends Play {}
