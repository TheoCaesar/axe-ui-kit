import { Component, signal } from "@angular/core";
import { NexaDatePicker } from "@nexa-ui/angular";
import { addDays, getToday, startOfMonth, type DatePreset } from "@nexa-ui/core";

const today = getToday();

@Component({
  selector: "demo-date-picker-presets",
  imports: [NexaDatePicker],
  template: `
    <nexa-date-picker
      label="Report"
      mode="range"
      [max]="today"
      [presets]="presets"
      [value]="value()"
      (valueChange)="value.set($any($event))"
    />
  `,
})
export default class Presets {
  readonly today = today;
  readonly value = signal({ start: addDays(today, -6), end: today });
  readonly presets: DatePreset[] = [
    { label: "Last 7 days", value: { start: addDays(today, -6), end: today } },
    { label: "Last 30 days", value: { start: addDays(today, -29), end: today } },
    { label: "This month", value: { start: startOfMonth(today), end: today } },
  ];
}
