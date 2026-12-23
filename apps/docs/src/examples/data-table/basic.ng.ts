import { Component } from "@angular/core";
import { NEXA_DATA_TABLE, NexaBadge } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { people, toEuro, type Person } from "./people";

@Component({
  selector: "demo-data-table-basic",
  imports: [NEXA_DATA_TABLE, NexaBadge],
  template: `
    <nexa-data-table ariaLabel="People" [columns]="columns" [data]="people" showSearch>
      <ng-template nexaTableCell="status" let-row>
        <span nexaBadge [color]="$any(colors)[row.status]">{{ row.status }}</span>
      </ng-template>
    </nexa-data-table>
  `,
})
export default class Basic {
  readonly people = people;
  readonly colors = { active: "success", invited: "info", blocked: "danger" };
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name", filter: "text" },
    { id: "team", header: "Team", filter: "select" },
    { id: "status", header: "Status", filter: "select" },
    { id: "started", header: "Started", filter: "date" },
    { id: "salary", header: "Salary", align: "end", filter: "number", format: toEuro },
  ];
}
