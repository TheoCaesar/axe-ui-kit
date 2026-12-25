import { Component, signal } from "@angular/core";
import { NexaStatementTable } from "@nexa-ui/angular";
import type { DataTableState } from "@nexa-ui/core";
import { TRANSACTIONS } from "../finance-data";

@Component({
  selector: "demo-statement-table-arrange",
  imports: [NexaStatementTable],
  template: `
    <nexa-statement-table
      openingBalance="1535"
      currency="EUR"
      locale="en"
      reorderable
      resizable
      pinnable
      columnMenu
      showTotals
      [transactions]="transactions"
      [(state)]="state"
    />
  `,
})
export default class Arrange {
  readonly transactions = TRANSACTIONS;
  readonly state = signal<Partial<DataTableState>>({ pinned: { start: ["date"], end: ["balance"] } });
}
