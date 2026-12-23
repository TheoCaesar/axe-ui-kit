import { Component } from "@angular/core";
import { NexaColorPicker } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-color-picker",
  imports: [NexaColorPicker],
  template: `
    <nexa-color-picker
      value="#4f46e5"
      [label]="args().label"
      [format]="args().format"
      [alpha]="args().alpha"
      [variant]="args().variant"
      [size]="args().size"
      [clearable]="args().clearable"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayColorPicker extends Play {}
