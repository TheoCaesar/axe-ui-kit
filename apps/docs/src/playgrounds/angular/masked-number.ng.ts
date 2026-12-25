import { Component } from "@angular/core";
import { NexaMaskedNumber } from "@nexa-ui/angular";
import { IBAN } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-masked-number",
  imports: [NexaMaskedNumber],
  template: `<nexa-masked-number
    [value]="iban"
    [visibleEnd]="args().visibleEnd"
    [copyable]="args().copyable"
    [hideToggle]="args().hideToggle"
    [bordered]="args().bordered"
  />`,
})
export default class PlayMaskedNumber extends Play {
  readonly iban = IBAN;
}
