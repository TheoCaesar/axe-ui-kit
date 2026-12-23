import { Component } from "@angular/core";
import { NexaButton, NexaTooltip } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-tooltip",
  imports: [NexaButton, NexaTooltip],
  template: `
    <button
      nexaButton
      [nexaTooltip]="args().content"
      [tooltipPlacement]="args().placement"
      [tooltipVariant]="args().variant"
      [tooltipSize]="args().size"
      [tooltipOpenDelay]="args().openDelay"
      [tooltipArrow]="args().arrow"
    >
      Save
    </button>
  `,
})
export default class PlayTooltip extends Play {}
