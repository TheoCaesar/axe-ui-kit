import { Component, computed, signal } from "@angular/core";
import { NexaFilterBar } from "@nexa-ui/angular";
import { filterRows, type DataTableState, type FilterBarView } from "@nexa-ui/core";
import { ORDERS, ORDER_COLUMNS } from "../app-data";

@Component({
  selector: "demo-filter-bar-views",
  imports: [NexaFilterBar],
  template: `
    <nexa-filter-bar
      [columns]="columns"
      [data]="orders"
      [views]="views"
      [count]="left().length"
      [(state)]="state"
    />
    <ul>
      @for (order of left(); track order.id) {
        <li>{{ order.customer }}: {{ order.status }}</li>
      }
    </ul>
  `,
})
export default class FilterBarViewsDemo {
  readonly columns = ORDER_COLUMNS;
  readonly orders = ORDERS;
  readonly views: FilterBarView[] = [
    { value: "all", label: "All orders" },
    { value: "todo", label: "To do", filters: { status: ["Open", "Late"] } },
    { value: "big", label: "Above 100", filters: { amount: { min: 100 } } },
  ];
  readonly state = signal<Partial<DataTableState>>({});
  readonly left = computed(() => filterRows(ORDERS, ORDER_COLUMNS, this.state()));
}
