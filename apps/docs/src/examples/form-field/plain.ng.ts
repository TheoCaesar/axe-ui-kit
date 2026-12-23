import { Component } from "@angular/core";
import { NEXA_FORM_FIELD } from "@nexa-ui/angular";

@Component({
  selector: "demo-form-field-plain",
  imports: [...NEXA_FORM_FIELD],
  template: `
    <div class="demo-field">
      <nexa-form-field label="Country" helperText="Where you live now." fullWidth>
        <select nexaFormFieldControl>
          <option>Netherlands</option>
          <option>Italy</option>
        </select>
      </nexa-form-field>
      <nexa-form-field label="Volume" fullWidth>
        <input nexaFormFieldControl type="range" />
      </nexa-form-field>
      <nexa-form-field label="Contract" optionalText="(optional)" fullWidth>
        <input nexaFormFieldControl type="file" />
      </nexa-form-field>
    </div>
  `,
})
export default class FormFieldPlainDemo {}
