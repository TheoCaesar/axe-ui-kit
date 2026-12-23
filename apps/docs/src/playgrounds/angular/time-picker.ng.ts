import { Component } from "@angular/core";
import { NexaTimePicker } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-time-picker",
  imports: [NexaTimePicker],
  template: `
    <nexa-time-picker
      value="09:30"
      [label]="args().label"
      [view]="args().view"
      [step]="args().step"
      [locale]="args().locale"
      [variant]="args().variant"
      [size]="args().size"
      [showNow]="args().showNow"
      [clearable]="args().clearable"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayTimePicker extends Play {}
