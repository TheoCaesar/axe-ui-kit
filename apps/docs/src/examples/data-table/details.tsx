import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { people, type Person } from "./people";

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "team", header: "Team" },
  { id: "status", header: "Status" },
];

export default function Details() {
  return (
    <DataTable
      aria-label="People"
      columns={columns}
      data={people}
      defaultState={{ pageSize: 5, expanded: ["2"] }}
      pageSizeOptions={[5, 10, 25]}
      renderDetail={(row) => (
        <span>
          {row.name} works in {row.city}. Write to <a href={`mailto:${row.email}`}>{row.email}</a>.
        </span>
      )}
    />
  );
}
