import type { DataTableState } from "@nexa-ui/core";
import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import { useEffect, useState } from "react";
import { people, type Person } from "./people";

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "team", header: "Team", sortable: false },
  { id: "city", header: "City", sortable: false },
];

/** Plays the server. In your app this is a fetch() that sends the state along. */
async function load({ search = "", sort = [], page = 1, pageSize = 10 }: Partial<DataTableState>) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const found = people.filter((row) => row.name.toLowerCase().includes(search.toLowerCase()));
  if (sort[0]) found.sort((a, b) => a.name.localeCompare(b.name) * (sort[0]!.direction === "desc" ? -1 : 1));
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}

export default function Server() {
  const [state, setState] = useState<Partial<DataTableState>>({ page: 1, pageSize: 5 });
  const [answer, setAnswer] = useState<{ rows: Person[]; total: number; for?: object }>({
    rows: [],
    total: 0,
  });

  useEffect(() => {
    let old = false;
    void load(state).then((result) => {
      if (!old) setAnswer({ ...result, for: state });
    });
    return () => {
      old = true;
    };
  }, [state]);

  return (
    <DataTable
      aria-label="People from a server"
      columns={columns}
      data={answer.rows}
      rowCount={answer.total}
      loading={answer.for !== state}
      manual
      state={state}
      onStateChange={setState}
      showSearch
    />
  );
}
