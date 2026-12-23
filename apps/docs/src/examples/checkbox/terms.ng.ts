import { Component } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaButton, NexaCheckbox } from "@nexa-ui/angular";

@Component({
  selector: "demo-checkbox-terms",
  imports: [NexaButton, NexaCheckbox, ReactiveFormsModule],
  template: `
    <div class="demo-stack">
      <nexa-checkbox [formControl]="terms" errorText="You must accept the terms."
        >I accept the terms</nexa-checkbox
      >
      <button nexaButton (click)="terms.markAsTouched()">Sign up</button>
    </div>
  `,
})
export default class Terms {
  readonly terms = new FormControl(false, Validators.requiredTrue);
}
