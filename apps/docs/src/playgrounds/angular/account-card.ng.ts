import { Component } from "@angular/core";
import { NexaAccountCard } from "@nexa-ui/angular";
import { ACCOUNTS } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-account-card",
  imports: [NexaAccountCard],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-account-card
      [account]="account"
      locale="en"
      [variant]="args().variant"
      [bordered]="args().bordered"
      [hideBalance]="args().hideBalance"
      [shortAmounts]="args().shortAmounts"
      [uppercase]="args().uppercase"
      [selected]="args().selected"
    />
  </div>`,
})
export default class PlayAccountCard extends Play {
  readonly account = ACCOUNTS[0]!;
}
