import { Component } from "@angular/core";
import { NexaChip } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-chip",
  imports: [NexaChip],
  template: `
    <nexa-chip
      [variant]="args().variant"
      [color]="args().color"
      [size]="args().size"
      [shape]="args().shape"
      [selectable]="args().selectable"
      [removable]="args().removable"
      [disabled]="args().disabled"
      [bordered]="args().bordered"
      >{{ args().label }}</nexa-chip
    >
  `,
})
export default class PlayChip extends Play {}
