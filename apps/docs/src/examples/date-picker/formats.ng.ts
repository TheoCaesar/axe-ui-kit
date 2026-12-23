import { Component } from "@angular/core";
import { NexaDatePicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-date-picker-formats",
  imports: [NexaDatePicker],
  template: `
    <div class="demo-field">
      <nexa-date-picker label="British" locale="en-GB" value="2027-01-31" fullWidth />
      <nexa-date-picker label="In words" [format]="{ dateStyle: 'full' }" value="2027-01-31" fullWidth />
    </div>
  `,
})
export default class Formats {}
