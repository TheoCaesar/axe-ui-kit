import { Component } from "@angular/core";
import { NexaButton, NexaLoader } from "@nexa-ui/angular";

@Component({
  selector: "demo-loader-in-use",
  imports: [NexaButton, NexaLoader],
  template: `
    <div class="demo-row">
      <button nexaButton>Sending <nexa-loader color="current" size="sm" label="" /></button>
      <nexa-loader color="neutral" label="Anna is typing" showLabel />
    </div>
  `,
})
export default class InUse {}
