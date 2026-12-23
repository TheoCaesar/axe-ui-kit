import { Component } from "@angular/core";
import { NexaTimePicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-time-picker-clocks",
  imports: [NexaTimePicker],
  template: `
    <div class="demo-field">
      <nexa-time-picker label="Your own language" value="21:05" />
      <nexa-time-picker label="Always 24 hours" [hourCycle]="24" value="21:05" />
      <nexa-time-picker label="With seconds" showSeconds showNow clearable value="21:05:30" />
    </div>
  `,
})
export default class TimePickerClocksDemo {}
