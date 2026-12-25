import { Component } from "@angular/core";
import { NexaTransactionDetails } from "@nexa-ui/angular";
import { TRANSACTIONS } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-transaction-details",
  imports: [NexaTransactionDetails],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-transaction-details
      [transaction]="transaction"
      locale="en"
      [variant]="args().variant"
      [bordered]="args().bordered"
      [receipt]="args().receipt"
    />
  </div>`,
})
export default class PlayTransactionDetails extends Play {
  readonly transaction = TRANSACTIONS[1]!;
}
