import { Component } from "@angular/core";
import { NexaStatementTable } from "@nexa-ui/angular";
import { TRANSACTIONS } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-statement-table",
  imports: [NexaStatementTable],
  template: `<nexa-statement-table
    [transactions]="transactions"
    openingBalance="1535"
    currency="EUR"
    locale="en"
    [hideSummary]="args().hideSummary"
    [showSearch]="args().showSearch"
    [showExport]="args().showExport"
    [filterDisplay]="args().filterDisplay"
    [reorderable]="args().reorderable"
    [resizable]="args().resizable"
    [pinnable]="args().pinnable"
    [columnMenu]="args().columnMenu"
    [scrollBody]="args().scrollBody"
    [showColumns]="args().showColumns"
    [showTotals]="args().showTotals"
    [groupable]="args().groupable"
    [hideFilters]="args().hideFilters"
    [striped]="args().striped"
  />`,
})
export default class PlayStatementTable extends Play {
  readonly transactions = TRANSACTIONS;
}
