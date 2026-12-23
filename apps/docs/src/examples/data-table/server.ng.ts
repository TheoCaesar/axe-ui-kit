import { Component, computed, effect, signal } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn, DataTableState } from "@nexa-ui/core";
import { people, type Person } from "./people";

/** Plays the server. In your app this is a request that sends the state along. */
async function load({ search = "", sort = [], page = 1, pageSize = 10 }: Partial<DataTableState>) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const found = people.filter((row) => row.name.toLowerCase().includes(search.toLowerCase()));
  if (sort[0]) found.sort((a, b) => a.name.localeCompare(b.name) * (sort[0]!.direction === "desc" ? -1 : 1));
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}

@Component({
  selector: "demo-data-table-server",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People from a server"
      manual
      showSearch
      [columns]="columns"
      [data]="answer().rows"
      [rowCount]="answer().total"
      [loading]="loading()"
      [(state)]="state"
    />
  `,
})
export default class Server {
  readonly state = signal<Partial<DataTableState>>({ page: 1, pageSize: 5 });
  readonly answer = signal<{ rows: Person[]; total: number; for?: object }>({ rows: [], total: 0 });
  readonly loading = computed(() => this.answer().for !== this.state());
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team", sortable: false },
    { id: "city", header: "City", sortable: false },
  ];

  constructor() {
    effect((onCleanup) => {
      const state = this.state();
      let old = false;
      onCleanup(() => (old = true));
      void load(state).then((result) => {
        if (!old) this.answer.set({ ...result, for: state });
      });
    });
  }
}
