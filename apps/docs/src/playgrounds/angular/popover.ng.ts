import { Component } from "@angular/core";
import { NEXA_POPOVER, NexaButton, NexaCheckbox } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-popover",
  imports: [NEXA_POPOVER, NexaButton, NexaCheckbox],
  template: `
    <button nexaButton [nexaPopoverTrigger]="filters">Filters</button>
    <nexa-popover
      #filters
      [placement]="args().placement"
      [size]="args().size"
      [arrow]="args().arrow"
      [modal]="args().modal"
      [showCloseButton]="args().showCloseButton"
      [closeOnEscape]="args().closeOnEscape"
      [closeOnOutsidePress]="args().closeOnOutsidePress"
    >
      <h2 nexaPopoverTitle>Filters</h2>
      <p nexaPopoverDescription>Narrow down the list of orders.</p>
      <div nexaPopoverBody class="demo-stack">
        <nexa-checkbox>Only open orders</nexa-checkbox>
        <button nexaButton size="sm" nexaPopoverClose>Apply</button>
      </div>
    </nexa-popover>
  `,
})
export default class PlayPopover extends Play {}
