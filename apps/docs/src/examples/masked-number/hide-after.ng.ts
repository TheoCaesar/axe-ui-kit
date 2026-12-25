import { Component } from "@angular/core";
import { NexaMaskedNumber } from "@nexa-ui/angular";
import { IBAN } from "../finance-data";

@Component({
  selector: "demo-masked-number-hide-after",
  imports: [NexaMaskedNumber],
  template: ` <nexa-masked-number [value]="iban" hideAfter="5000" copyable /> `,
})
export default class HideAfter {
  readonly iban = IBAN;
}
