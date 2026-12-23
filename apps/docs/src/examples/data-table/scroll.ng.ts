import { Component } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { people, type Person } from "./people";

@Component({
  selector: "demo-data-table-scroll",
  imports: [NEXA_DATA_TABLE],
  template: `
    <div style="height: 24rem">
      <nexa-data-table
        ariaLabel="People"
        scrollBody="parent"
        showSearch
        paginationAlign="split"
        [columns]="columns"
        [data]="people"
        [state]="{ pageSize: 25 }"
      />
    </div>
  `,
})
export default class Scroll {
  readonly people = people;
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team" },
    { id: "city", header: "City" },
  ];
}
