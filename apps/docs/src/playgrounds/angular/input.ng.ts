import { Component } from "@angular/core";
import { NexaInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-input",
  imports: [NexaInput],
  template: `
    <nexa-input
      [label]="args().label"
      [placeholder]="args().placeholder"
      [helperText]="args().helperText"
      [errorText]="args().errorText"
      [variant]="args().variant"
      [size]="args().size"
      [invalid]="args().invalid"
      [clearable]="args().clearable"
      [required]="args().required"
      [loading]="args().loading"
      [readOnly]="args().readOnly"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayInput extends Play {}
