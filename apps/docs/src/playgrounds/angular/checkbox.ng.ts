import { Component } from "@angular/core";
import { NexaCheckbox } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-checkbox",
  imports: [NexaCheckbox],
  template: `
    <nexa-checkbox
      [checked]="true"
      [helperText]="args().helperText"
      [variant]="args().variant"
      [size]="args().size"
      [labelPosition]="args().labelPosition"
      [invalid]="args().invalid"
      [readOnly]="args().readOnly"
      [disabled]="args().disabled"
      >{{ args().label }}</nexa-checkbox
    >
  `,
})
export default class PlayCheckbox extends Play {}
