import { Component } from "@angular/core";
import { NexaCombobox } from "@nexa-ui/angular";
import { countries } from "../../examples/combobox/countries";
import { Play } from "../play.ng";

@Component({
  selector: "play-combobox",
  imports: [NexaCombobox],
  template: `
    <div class="demo-field">
      @for (multiple of [args().multiple]; track multiple) {
        <nexa-combobox
          fullWidth
          [options]="countries"
          [label]="args().label"
          [placeholder]="args().placeholder"
          [filter]="args().filter"
          [variant]="args().variant"
          [size]="args().size"
          [multiple]="multiple"
          [clearable]="args().clearable"
          [invalid]="args().invalid"
          [disabled]="args().disabled"
        />
      }
    </div>
  `,
})
export default class PlayCombobox extends Play {
  readonly countries = countries;
}
