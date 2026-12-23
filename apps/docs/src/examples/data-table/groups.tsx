import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { people, toEuro, type Person } from "./people";

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "team", header: "Team" },
  { id: "city", header: "City" },
  { id: "salary", header: "Salary", align: "end", aggregate: "sum", format: toEuro },
];

export default function Groups() {
  return (
    <DataTable
      aria-label="People by team"
      columns={columns}
      data={people}
      groupable
      columnMenu
      showTotals
      defaultState={{ groupBy: ["team"], expanded: ["team:Design"] }}
    />
  );
}
