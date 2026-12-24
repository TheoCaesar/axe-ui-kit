import { Component } from "@angular/core";
import { NEXA_COLLAPSIBLE } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-collapsible",
  imports: [NEXA_COLLAPSIBLE],
  template: `
    <nexa-collapsible
      style="width: 20rem"
      [label]="args().label"
      [description]="args().description"
      [variant]="args().variant"
      [size]="args().size"
      [chevronPosition]="args().chevronPosition"
      [inline]="args().inline"
      [bordered]="args().bordered"
      [disabled]="args().disabled"
      >We send your order within two working days.</nexa-collapsible
    >
  `,
})
export default class PlayCollapsible extends Play {}
