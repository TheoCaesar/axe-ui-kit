import { Component } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-input-validation",
  imports: [NexaInput, ReactiveFormsModule],
  template: `
    <div class="demo-field">
      <nexa-input
        label="Email"
        type="email"
        fullWidth
        [formControl]="email"
        helperText="Leave the field to check it."
        [errorText]="
          email.hasError('required') ? 'We need your email address.' : 'That is not an email address.'
        "
      />
    </div>
  `,
})
export default class Validation {
  readonly email = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
}
