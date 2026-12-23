import { Component } from "@angular/core";
import { NexaTimePicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-time-picker-appointment",
  imports: [NexaTimePicker],
  template: `
    <nexa-time-picker
      label="Appointment"
      helperText="We have lunch from 12 to 1."
      view="list"
      step="30"
      min="09:00"
      max="17:00"
      [isTimeDisabled]="isLunch"
    />
  `,
})
export default class TimePickerAppointmentDemo {
  readonly isLunch = (time: string) => time >= "12:00" && time < "13:00";
}
