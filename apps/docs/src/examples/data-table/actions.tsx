import { Button, DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { useMemo, useState } from "react";
import { people, type Person } from "./people";

export default function Actions() {
  const [rows, setRows] = useState(people);

  const columns = useMemo<DataTableColumnDef<Person>[]>(() => {
    const block = (id: string) =>
      setRows((all) => all.map((row) => (row.id === id ? { ...row, status: "blocked" } : row)));
    return [
      { id: "name", header: "Name" },
      { id: "email", header: "Email" },
      { id: "status", header: "Status" },
      {
        id: "actions",
        header: "Actions",
        actions: true,
        cell: (row) => (
          <Button
            size="sm"
            variant="secondary"
            disabled={row.status === "blocked"}
            aria-label={`Block ${row.name}`}
            onClick={() => block(row.id)}
          >
            Block
          </Button>
        ),
      },
    ];
  }, []);

  return (
    <DataTable
      aria-label="People"
      columns={columns}
      data={rows}
      selection="multiple"
      getRowLabel={(row) => row.name}
      bulkActions={({ ids }) => (
        <Button
          size="sm"
          color="danger"
          onClick={() => setRows((all) => all.filter((row) => !ids.includes(row.id)))}
        >
          Delete {ids.length}
        </Button>
      )}
    />
  );
}
