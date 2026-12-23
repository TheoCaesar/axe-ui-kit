import { Component } from "@angular/core";
import { NEXA_STEPPER, NexaButton, NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-stepper-panels",
  imports: [NEXA_STEPPER, NexaButton, NexaInput],
  template: `
    <nexa-stepper clickable class="demo-stack">
      <ol nexaStepperList aria-label="Sign up">
        <li nexaStep label="Account"></li>
        <li nexaStep label="Profile"></li>
      </ol>
      <div [nexaStepperPanel]="0"><nexa-input label="Email" type="email" /></div>
      <div [nexaStepperPanel]="1"><nexa-input label="Display name" /></div>
      <div nexaStepperPanel="complete">All done, welcome!</div>
      <div class="demo-row">
        <button nexaButton nexaStepperPrevious variant="secondary">Back</button>
        <button nexaButton nexaStepperNext>Next</button>
      </div>
    </nexa-stepper>
  `,
})
export default class Panels {}
