import { Component } from "@angular/core";
import { NexaPasswordInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-password-input",
  imports: [NexaPasswordInput],
  template: `
    <div class="demo-field">
      <nexa-password-input
        fullWidth
        [label]="args().label"
        [variant]="args().variant"
        [size]="args().size"
        [rules]="args().rules"
        [showStrength]="args().showStrength"
        [disabled]="args().disabled"
      />
    </div>
  `,
})
export default class PlayPasswordInput extends Play {}
