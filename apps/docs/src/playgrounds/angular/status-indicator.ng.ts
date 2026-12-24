import { Component } from "@angular/core";
import { NEXA_STATUS_INDICATOR } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-status-indicator",
  imports: [NEXA_STATUS_INDICATOR],
  template: `
    <nexa-status-indicator
      [color]="args().color"
      [variant]="args().variant"
      [size]="args().size"
      [pulse]="args().pulse"
      [showIcon]="args().icon"
      [hideLabel]="args().hideLabel"
      [bordered]="args().bordered"
      >{{ args().text }}</nexa-status-indicator
    >
  `,
})
export default class PlayStatusIndicator extends Play {}
