import { Component } from "@angular/core";
import { NexaDatePicker } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-date-picker",
  imports: [NexaDatePicker],
  template: `
    @for (mode of [args().mode]; track mode) {
      <nexa-date-picker
        [mode]="mode"
        [label]="args().label"
        [locale]="args().locale"
        [variant]="args().variant"
        [size]="args().size"
        [clearable]="args().clearable"
        [openOnClick]="args().openOnClick"
        [showToday]="args().showToday"
        [invalid]="args().invalid"
        [disabled]="args().disabled"
      />
    }
  `,
})
export default class PlayDatePicker extends Play {}
