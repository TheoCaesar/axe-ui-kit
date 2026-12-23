import { Component } from "@angular/core";
import { NexaRadio, NexaRadioGroup } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-radio",
  imports: [NexaRadio, NexaRadioGroup],
  template: `
    <nexa-radio-group
      value="standard"
      [label]="args().label"
      [variant]="args().variant"
      [size]="args().size"
      [orientation]="args().orientation"
      [labelPosition]="args().labelPosition"
      [invalid]="args().invalid"
      [readOnly]="args().readOnly"
      [disabled]="args().disabled"
    >
      <nexa-radio value="standard">Standard</nexa-radio>
      <nexa-radio value="express">Express</nexa-radio>
      <nexa-radio value="pickup">Pick up in store</nexa-radio>
    </nexa-radio-group>
  `,
})
export default class PlayRadio extends Play {}
