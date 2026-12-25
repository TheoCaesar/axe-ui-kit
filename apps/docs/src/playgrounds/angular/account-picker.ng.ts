import { Component } from "@angular/core";
import { NexaAccountPicker } from "@nexa-ui/angular";
import { ACCOUNTS } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-account-picker",
  imports: [NexaAccountPicker],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-account-picker
      [accounts]="accounts"
      value="daily"
      locale="en"
      fullWidth
      [label]="args().label"
      [size]="args().size"
      [disabled]="args().disabled"
    />
  </div>`,
})
export default class PlayAccountPicker extends Play {
  readonly accounts = ACCOUNTS;
}
