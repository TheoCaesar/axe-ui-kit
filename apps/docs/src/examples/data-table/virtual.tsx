import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { makePeople, type Person } from "./people";

const thousands = makePeople(10_000);
const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "email", header: "Email" },
  { id: "city", header: "City" },
];

export default function Virtual() {
  return (
    <DataTable
      aria-label="Ten thousand people"
      columns={columns}
      data={thousands}
      virtual
      pagination={false}
      maxHeight={360}
      showSearch
    />
  );
}
