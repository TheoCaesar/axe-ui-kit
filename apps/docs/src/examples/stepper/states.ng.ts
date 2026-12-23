import { Component } from "@angular/core";
import { NEXA_STEPPER } from "@nexa-ui/angular";

@Component({
  selector: "demo-stepper-states",
  imports: [NEXA_STEPPER],
  template: `
    <nexa-stepper [value]="2" orientation="vertical">
      <ol nexaStepperList aria-label="Release">
        <li nexaStep label="Build"></li>
        <li nexaStep label="Test" error description="2 tests failed"></li>
        <li nexaStep label="Deploy" loading></li>
        <li nexaStep label="Announce" optional></li>
      </ol>
    </nexa-stepper>
  `,
})
export default class States {}
