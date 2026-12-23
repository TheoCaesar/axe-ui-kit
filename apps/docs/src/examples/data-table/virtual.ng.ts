import { Component } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { makePeople, type Person } from "./people";

@Component({
  selector: "demo-data-table-virtual",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="Ten thousand people"
      virtual
      showSearch
      [pagination]="false"
      [maxHeight]="360"
      [columns]="columns"
      [data]="thousands"
    />
  `,
})
export default class Virtual {
  readonly thousands = makePeople(10_000);
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "email", header: "Email" },
    { id: "city", header: "City" },
  ];
}
