import { Component } from "@angular/core";
import { NexaStatementTable } from "@nexa-ui/angular";
import type { DataTableColumn, StatementRow } from "@nexa-ui/core";
import { TRANSACTIONS } from "../finance-data";

@Component({
  selector: "demo-statement-table-column",
  imports: [NexaStatementTable],
  template: `
    <nexa-statement-table
      openingBalance="1535"
      currency="EUR"
      locale="en"
      [transactions]="transactions"
      [columns]="columns"
    />
  `,
})
export default class Column {
  readonly transactions = TRANSACTIONS;
  readonly columns: DataTableColumn<StatementRow>[] = [
    { id: "reference", header: "Reference", accessor: (row) => row.reference ?? "" },
  ];
}
