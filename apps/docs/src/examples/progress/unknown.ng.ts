import { Component } from "@angular/core";
import { NexaCircularProgress, NexaProgress } from "@nexa-ui/angular";

@Component({
  selector: "demo-progress-unknown",
  imports: [NexaCircularProgress, NexaProgress],
  template: `
    <div class="demo-field">
      <nexa-progress label="Looking for updates" />
      <nexa-circular-progress aria-label="Looking for updates" />
    </div>
  `,
})
export default class Unknown {}
