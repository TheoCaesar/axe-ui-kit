import { Component } from "@angular/core";
import { NEXA_FORM_FIELD } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-form-field",
  imports: [NEXA_FORM_FIELD],
  template: `
    <nexa-form-field
      [label]="args().label"
      [helperText]="args().helperText"
      [errorText]="args().errorText"
      [size]="args().size"
      [orientation]="args().orientation"
      [required]="args().required"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
      ><select nexaFormFieldControl>
        <option>Netherlands</option>
        <option>Italy</option>
      </select></nexa-form-field
    >
  `,
})
export default class PlayFormField extends Play {}
