import { Component } from "@angular/core";
import { NexaProgress } from "@nexa-ui/angular";

@Component({
  selector: "demo-progress-value-position",
  imports: [NexaProgress],
  template: `
    <div style="display: grid; gap: 1.5rem; width: min(20rem, 100%)">
      <nexa-progress label="Photos" [value]="64" showValue valuePosition="floating-top" />
      <nexa-progress label="Videos" [value]="35" showValue valuePosition="end" />
    </div>
  `,
})
export default class ValuePosition {}
