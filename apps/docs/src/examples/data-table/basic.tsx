import { Badge, DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { people, toEuro, type Person } from "./people";

const colors = { active: "success", invited: "info", blocked: "danger" } as const;

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  {
    id: "status",
    header: "Status",
    filter: "select",
    cell: (row) => <Badge color={colors[row.status]}>{row.status}</Badge>,
  },
  { id: "started", header: "Started", filter: "date" },
  { id: "salary", header: "Salary", align: "end", filter: "number", format: toEuro },
];

export default function Basic() {
  return <DataTable aria-label="People" columns={columns} data={people} showSearch />;
}
