import { getToday } from "@nexa-ui/core";
import { Component } from "@angular/core";
import { NexaDateRangePicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-date-range-picker-stay",
  imports: [NexaDateRangePicker],
  template: `
    <nexa-date-range-picker
      label="Your stay"
      helperText="At least two nights, at most two weeks."
      [presets]="[]"
      [min]="today"
      minDays="3"
      maxDays="15"
    />
  `,
})
export default class DateRangePickerStayDemo {
  readonly today = getToday();
}
