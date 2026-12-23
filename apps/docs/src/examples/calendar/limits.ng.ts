import { Component } from "@angular/core";
import { NexaCalendar } from "@nexa-ui/angular";
import { addDays, getToday, getWeekday } from "@nexa-ui/core";

@Component({
  selector: "demo-calendar-limits",
  imports: [NexaCalendar],
  template: `<nexa-calendar [min]="today" [max]="max" [isDateDisabled]="isWeekend" />`,
})
export default class Limits {
  readonly today = getToday();
  readonly max = addDays(this.today, 60);
  readonly isWeekend = (date: string) => [0, 6].includes(getWeekday(date));
}
