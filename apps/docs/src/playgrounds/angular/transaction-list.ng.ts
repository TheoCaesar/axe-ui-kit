import { Component } from "@angular/core";
import { NEXA_TRANSACTION_LIST } from "@nexa-ui/angular";
import { TODAY, TRANSACTIONS } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-transaction-list",
  imports: [NEXA_TRANSACTION_LIST],
  template: `<nexa-transaction-list
    [transactions]="transactions"
    [today]="today"
    locale="en"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [showTotals]="args().showTotals"
    [hideAmounts]="args().hideAmounts"
    [loading]="args().loading"
  />`,
})
export default class PlayTransactionList extends Play {
  readonly transactions = TRANSACTIONS;
  readonly today = TODAY;
}
