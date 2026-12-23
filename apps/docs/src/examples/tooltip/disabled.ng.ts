import { Component } from "@angular/core";
import { NexaButton, NexaTooltip } from "@nexa-ui/angular";

@Component({
  selector: "demo-tooltip-disabled",
  imports: [NexaButton, NexaTooltip],
  template: `
    <span tabindex="0" style="display: inline-block" nexaTooltip="You need edit rights to publish">
      <button nexaButton disabled>Publish</button>
    </span>
  `,
})
export default class Disabled {}
