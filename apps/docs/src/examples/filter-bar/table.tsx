import type { DataTableState } from "@nexa-ui/core";
import { DataTable, FilterBar } from "@nexa-ui/react";
import { useState } from "react";
import { ORDERS, ORDER_COLUMNS } from "../app-data";

export default function FilterBarTableDemo() {
  const [state, setState] = useState<Partial<DataTableState>>({});
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <FilterBar columns={ORDER_COLUMNS} data={ORDERS} state={state} onStateChange={setState} />
      <DataTable
        caption="Orders"
        filterDisplay="none"
        columns={ORDER_COLUMNS}
        data={ORDERS}
        getRowId={(row) => row.id}
        state={state}
        onStateChange={setState}
      />
    </div>
  );
}
