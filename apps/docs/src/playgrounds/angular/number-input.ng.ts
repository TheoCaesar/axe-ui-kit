import { Component } from "@angular/core";
import { NexaNumberInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-number-input",
  imports: [NexaNumberInput],
  template: `
    <nexa-number-input
      [value]="2"
      [label]="args().label"
      [buttons]="args().buttons"
      [min]="args().min"
      [max]="args().max"
      [step]="args().step"
      [variant]="args().variant"
      [size]="args().size"
      [stepOnWheel]="args().stepOnWheel"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayNumberInput extends Play {}
