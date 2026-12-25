import { Component } from "@angular/core";
import { NexaAccountNumberInput } from "@nexa-ui/angular";
import { IBAN } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-account-number-input",
  imports: [NexaAccountNumberInput],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-account-number-input
      [value]="iban"
      fullWidth
      [label]="args().label"
      [size]="args().size"
      [disabled]="args().disabled"
    />
  </div>`,
})
export default class PlayAccountNumberInput extends Play {
  readonly iban = IBAN;
}
