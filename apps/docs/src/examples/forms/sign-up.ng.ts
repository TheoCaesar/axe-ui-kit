import { Component, inject, signal } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaButton, NexaCheckbox, NexaInput, NexaSelect } from "@nexa-ui/angular";

@Component({
  selector: "demo-forms-sign-up",
  imports: [NexaButton, NexaCheckbox, NexaInput, NexaSelect, ReactiveFormsModule],
  template: `
    <form class="demo-field" [formGroup]="form" (ngSubmit)="send()">
      <nexa-input
        label="Email"
        type="email"
        fullWidth
        formControlName="email"
        errorText="Enter an email address, such as ada@example.com."
      />
      <nexa-select
        label="Role"
        fullWidth
        [options]="roles"
        formControlName="role"
        errorText="Choose your role."
      />
      <nexa-checkbox formControlName="terms" errorText="Accept the terms to go on.">
        I accept the terms
      </nexa-checkbox>
      <button nexaButton type="submit">Sign up</button>
      @if (welcome()) {
        <span role="status">Welcome, {{ welcome() }}!</span>
      }
    </form>
  `,
})
export default class SignUp {
  readonly roles = [
    { value: "designer", label: "Designer" },
    { value: "developer", label: "Developer" },
  ];
  readonly welcome = signal("");
  readonly form = inject(NonNullableFormBuilder).group({
    email: ["", [Validators.required, Validators.email]],
    role: ["", Validators.required],
    terms: [false, Validators.requiredTrue],
  });

  send() {
    this.form.markAllAsTouched();
    this.welcome.set(this.form.valid ? this.form.getRawValue().email : "");
  }
}
