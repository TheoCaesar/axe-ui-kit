import { Component } from "@angular/core";
import { NEXA_FORM_FIELD } from "@nexa-ui/angular";

@Component({
  selector: "demo-form-field-group",
  imports: [...NEXA_FORM_FIELD],
  template: `
    <nexa-form-field label="Birthday" helperText="Day, month and year." group>
      <input aria-label="Day" placeholder="DD" size="2" />
      <input aria-label="Month" placeholder="MM" size="2" />
      <input aria-label="Year" placeholder="YYYY" size="4" />
    </nexa-form-field>
  `,
})
export default class FormFieldGroupDemo {}
