import { Component } from "@angular/core";
import { NexaCalendar } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-calendar",
  imports: [NexaCalendar],
  template: `
    @for (mode of [args().mode]; track mode) {
      <nexa-calendar
        [mode]="mode"
        [size]="args().size"
        [locale]="args().locale"
        [numberOfMonths]="args().numberOfMonths"
        [showWeekNumbers]="args().showWeekNumbers"
        [showToday]="args().showToday"
        [disabled]="args().disabled"
        [bordered]="args().bordered"
      />
    }
  `,
})
export default class PlayCalendar extends Play {}
