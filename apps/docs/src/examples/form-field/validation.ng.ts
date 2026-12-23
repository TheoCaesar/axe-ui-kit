import { Component } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_FORM_FIELD } from "@nexa-ui/angular";

@Component({
  selector: "demo-form-field-validation",
  imports: [...NEXA_FORM_FIELD, ReactiveFormsModule],
  template: `
    <nexa-form-field
      label="Email"
      helperText="Leave the field to see the error."
      [errorTexts]="{ required: 'Fill in your email.', email: 'This is not an email address.' }"
    >
      <input nexaFormFieldControl type="email" [formControl]="email" />
    </nexa-form-field>
  `,
})
export default class FormFieldValidationDemo {
  readonly email = new FormControl("", [Validators.required, Validators.email]);
}
