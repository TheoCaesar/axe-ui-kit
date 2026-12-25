import { Component } from "@angular/core";
import { NexaTransactionDetails } from "@nexa-ui/angular";
import { TRANSACTIONS } from "../finance-data";

@Component({
  selector: "demo-transaction-details-failed",
  imports: [NexaTransactionDetails],
  template: `<nexa-transaction-details locale="en" style="width: min(340px, 80vw)" [transaction]="failed" />`,
})
export default class Failed {
  readonly failed = TRANSACTIONS.find((one) => one.status === "failed")!;
}
