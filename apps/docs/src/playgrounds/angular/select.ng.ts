import { Component } from "@angular/core";
import { NexaSelect } from "@nexa-ui/angular";
import { fruit } from "../../examples/select/fruit";
import { Play } from "../play.ng";

@Component({
  selector: "play-select",
  imports: [NexaSelect],
  template: `
    <div class="demo-field">
      @for (multiple of [args().multiple]; track multiple) {
        <nexa-select
          fullWidth
          [options]="fruit"
          [label]="args().label"
          [placeholder]="args().placeholder"
          [variant]="args().variant"
          [size]="args().size"
          [multiple]="multiple"
          [clearable]="args().clearable"
          [invalid]="args().invalid"
          [loading]="args().loading"
          [disabled]="args().disabled"
        />
      }
    </div>
  `,
})
export default class PlaySelect extends Play {
  readonly fruit = fruit;
}
