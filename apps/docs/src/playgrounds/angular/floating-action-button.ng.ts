import { Component } from "@angular/core";
import { NEXA_FLOATING_ACTION_BUTTON } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-floating-action-button",
  imports: [NEXA_FLOATING_ACTION_BUTTON],
  template: `
    <nexa-floating-action-button
      position="static"
      [label]="args().label"
      [color]="args().color"
      [size]="args().size"
      [extended]="args().extended"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayFloatingActionButton extends Play {}
