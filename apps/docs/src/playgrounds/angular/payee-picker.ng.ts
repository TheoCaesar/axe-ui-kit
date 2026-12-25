import { Component } from "@angular/core";
import { NexaPayeePicker } from "@nexa-ui/angular";
import { PAYEES } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-payee-picker",
  imports: [NexaPayeePicker],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-payee-picker
      [payees]="payees"
      fullWidth
      [showRecent]="args().showRecent"
      [size]="args().size"
      [disabled]="args().disabled"
    />
  </div>`,
})
export default class PlayPayeePicker extends Play {
  readonly payees = PAYEES;
}
