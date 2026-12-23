import { Component, signal } from "@angular/core";
import { NEXA_DATA_TABLE, NexaButton } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { people, type Person } from "./people";

@Component({
  selector: "demo-data-table-actions",
  imports: [NEXA_DATA_TABLE, NexaButton],
  template: `
    <nexa-data-table
      ariaLabel="People"
      selection="multiple"
      [columns]="columns"
      [data]="rows()"
      [getRowLabel]="getRowLabel"
    >
      <ng-template nexaTableCell="actions" let-row>
        <button
          nexaButton
          size="sm"
          variant="secondary"
          [disabled]="row.status === 'blocked'"
          [attr.aria-label]="'Block ' + row.name"
          (click)="block(row.id)"
        >
          Block
        </button>
      </ng-template>
      <ng-template nexaTableBulkActions let-ids="ids">
        <button nexaButton size="sm" color="danger" (click)="remove(ids)">Delete {{ ids.length }}</button>
      </ng-template>
    </nexa-data-table>
  `,
})
export default class Actions {
  readonly rows = signal(people);
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "email", header: "Email" },
    { id: "status", header: "Status" },
    { id: "actions", header: "Actions", actions: true },
  ];
  readonly getRowLabel = (row: Person) => row.name;

  block(id: string) {
    this.rows.update((all) => all.map((row) => (row.id === id ? { ...row, status: "blocked" } : row)));
  }
  remove(ids: string[]) {
    this.rows.update((all) => all.filter((row) => !ids.includes(row.id)));
  }
}
