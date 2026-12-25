import { Component } from "@angular/core";
import { NexaAmountInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-amount-input",
  imports: [NexaAmountInput],
  template: `<nexa-amount-input
    locale="en"
    [label]="args().label"
    [currency]="args().currency"
    [size]="args().size"
    [disabled]="args().disabled"
  />`,
})
export default class PlayAmountInput extends Play {}
