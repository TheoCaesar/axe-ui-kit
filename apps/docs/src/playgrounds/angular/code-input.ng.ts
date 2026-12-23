import { Component } from "@angular/core";
import { NexaCodeInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-code-input",
  imports: [NexaCodeInput],
  template: `
    <nexa-code-input
      [label]="args().label"
      [length]="args().length"
      [type]="args().type"
      [groupSize]="args().groupSize"
      [variant]="args().variant"
      [size]="args().size"
      [attached]="args().attached"
      [mask]="args().mask"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayCodeInput extends Play {}
