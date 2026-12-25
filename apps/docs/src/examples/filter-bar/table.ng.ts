import { Component, signal } from "@angular/core";
import { NexaDataTable, NexaFilterBar } from "@nexa-ui/angular";
import type { DataTableState } from "@nexa-ui/core";
import { ORDERS, ORDER_COLUMNS } from "../app-data";

@Component({
  selector: "demo-filter-bar-table",
  imports: [NexaDataTable, NexaFilterBar],
  template: `
    <div style="display: grid; gap: 12px">
      <nexa-filter-bar [columns]="columns" [data]="orders" [(state)]="state" />
      <nexa-data-table
        caption="Orders"
        filterDisplay="none"
        [columns]="columns"
        [data]="orders"
        [(state)]="state"
      />
    </div>
  `,
})
export default class FilterBarTableDemo {
  readonly columns = ORDER_COLUMNS;
  readonly orders = ORDERS;
  readonly state = signal<Partial<DataTableState>>({});
}
