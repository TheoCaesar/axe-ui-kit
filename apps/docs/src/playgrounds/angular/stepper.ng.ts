import { Component, signal } from "@angular/core";
import { NEXA_STEPPER, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-stepper",
  imports: [NEXA_STEPPER, NexaButton],
  template: `
    <nexa-stepper
      [(value)]="step"
      [variant]="args().variant"
      [size]="args().size"
      [orientation]="args().orientation"
      [labelPosition]="args().labelPosition"
      [clickable]="args().clickable"
      [linear]="args().linear"
    >
      <ol nexaStepperList aria-label="Checkout">
        <li nexaStep label="Address" description="Where to send it"></li>
        <li nexaStep label="Payment" description="Card or invoice"></li>
        <li nexaStep label="Review" description="Check your order"></li>
      </ol>
      <div class="demo-row" style="margin-top: 1.5rem">
        <button nexaButton nexaStepperPrevious variant="secondary">Back</button>
        <button nexaButton nexaStepperNext>Next</button>
      </div>
    </nexa-stepper>
  `,
})
export default class PlayStepper extends Play {
  readonly step = signal(1);
}
