import { Component, signal } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn, DataTableState } from "@nexa-ui/core";
import { people, toEuro, type Person } from "./people";

@Component({
  selector: "demo-data-table-groups",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People by team"
      groupable
      columnMenu
      showTotals
      [columns]="columns"
      [data]="people"
      [(state)]="state"
    />
  `,
})
export default class Groups {
  readonly people = people;
  readonly state = signal<Partial<DataTableState>>({ groupBy: ["team"], expanded: ["team:Design"] });
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team" },
    { id: "city", header: "City" },
    { id: "salary", header: "Salary", align: "end", aggregate: "sum", format: toEuro },
  ];
}
