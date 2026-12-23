import { Component } from "@angular/core";
import { NEXA_DATA_TABLE, NEXA_MENU, NexaButton } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { people, type Person } from "./people";

@Component({
  selector: "demo-data-table-menus",
  imports: [NEXA_DATA_TABLE, NEXA_MENU, NexaButton],
  template: `
    <nexa-data-table
      ariaLabel="People"
      maxHeight="320"
      [columns]="columns"
      [data]="people"
      [getRowLabel]="getRowLabel"
    >
      <ng-template nexaTableCell="actions" let-row>
        <button
          nexaButton
          iconOnly
          size="sm"
          variant="ghost"
          [nexaMenuTrigger]="more"
          [attr.aria-label]="'More actions for ' + row.name"
        >
          ⋯
        </button>
        <nexa-menu #more placement="bottom-end">
          <button nexaMenuItem (click)="edit(row)">Edit</button>
          <button nexaMenuItem color="danger" (click)="remove(row)">Delete</button>
        </nexa-menu>
      </ng-template>
      <ng-template nexaTableRowMenu let-row>
        <button nexaMenuItem (click)="edit(row)">Edit</button>
        <button nexaMenuItem color="danger" (click)="remove(row)">Delete</button>
      </ng-template>
    </nexa-data-table>
  `,
})
export default class Menus {
  readonly people = people;
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team" },
    { id: "city", header: "City" },
    { id: "actions", header: "Actions", actions: true },
  ];
  readonly getRowLabel = (row: Person) => row.name;

  edit(row: Person) {
    alert(`Edit ${row.name}`);
  }
  remove(row: Person) {
    alert(`Delete ${row.name}`);
  }
}
