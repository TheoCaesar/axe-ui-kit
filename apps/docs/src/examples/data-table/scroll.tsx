import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { people, type Person } from "./people";

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "team", header: "Team" },
  { id: "city", header: "City" },
];

export default function Scroll() {
  return (
    <div style={{ height: "24rem" }}>
      <DataTable
        aria-label="People"
        columns={columns}
        data={people}
        scrollBody="parent"
        showSearch
        paginationAlign="split"
        defaultState={{ pageSize: 25 }}
      />
    </div>
  );
}
