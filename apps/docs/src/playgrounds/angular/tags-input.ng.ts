import { Component } from "@angular/core";
import { NexaTagsInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-tags-input",
  imports: [NexaTagsInput],
  template: `
    <nexa-tags-input
      [label]="args().label"
      [placeholder]="args().placeholder"
      [max]="args().max"
      [variant]="args().variant"
      [size]="args().size"
      [clearable]="args().clearable"
      [addOnBlur]="args().addOnBlur"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayTagsInput extends Play {}
