import { Component, signal } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn, DataTableState } from "@nexa-ui/core";
import { people, type Person } from "./people";

@Component({
  selector: "demo-data-table-details",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People"
      [columns]="columns"
      [data]="people"
      [pageSizeOptions]="[5, 10, 25]"
      [(state)]="state"
    >
      <ng-template nexaTableDetail let-row>
        {{ row.name }} works in {{ row.city }}. Write to <a [href]="'mailto:' + row.email">{{ row.email }}</a
        >.
      </ng-template>
    </nexa-data-table>
  `,
})
export default class Details {
  readonly people = people;
  readonly state = signal<Partial<DataTableState>>({ pageSize: 5, expanded: ["2"] });
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team" },
    { id: "status", header: "Status" },
  ];
}
