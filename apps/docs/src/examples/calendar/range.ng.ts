import { Component, signal } from "@angular/core";
import { NexaCalendar } from "@nexa-ui/angular";
import type { DateRange } from "@nexa-ui/core";

@Component({
  selector: "demo-calendar-range",
  imports: [NexaCalendar],
  template: `
    <div class="demo-stack">
      <nexa-calendar
        mode="range"
        [value]="stay()"
        (valueChange)="stay.set($any($event))"
        [minDays]="3"
        [maxDays]="7"
      />
      <span>
        @if (stay(); as days) {
          From {{ days.start }} to {{ days.end }}
        } @else {
          Choose three to seven days.
        }
      </span>
    </div>
  `,
})
export default class Range {
  readonly stay = signal<DateRange | null>(null);
}
