import { Component } from "@angular/core";
import { NexaDateRangePicker } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-date-range-picker",
  imports: [NexaDateRangePicker],
  template: `
    <nexa-date-range-picker
      [label]="args().label"
      [numberOfMonths]="args().numberOfMonths"
      [locale]="args().locale"
      [variant]="args().variant"
      [size]="args().size"
      [clearable]="args().clearable"
      [openOnClick]="args().openOnClick"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayDateRangePicker extends Play {}
