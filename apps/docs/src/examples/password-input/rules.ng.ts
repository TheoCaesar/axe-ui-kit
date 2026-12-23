import { Component } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaPasswordInput, passwordRulesValidator } from "@nexa-ui/angular";
import { passwordRules } from "@nexa-ui/core";

@Component({
  selector: "demo-password-input-rules",
  imports: [NexaPasswordInput, ReactiveFormsModule],
  template: `
    <div class="demo-field">
      <nexa-password-input label="New password" fullWidth [rules]="rules" [formControl]="password" />
    </div>
  `,
})
export default class Rules {
  readonly rules = [
    passwordRules.minLength(12),
    passwordRules.number(),
    passwordRules.custom("no-name", "Does not contain your name (ada)", (value) => !/ada/i.test(value)),
  ];
  // The form is only valid once the password meets the same rules.
  readonly password = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, passwordRulesValidator(this.rules)],
  });
}
