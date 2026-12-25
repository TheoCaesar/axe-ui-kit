import { filterRows, type DataTableState, type FilterBarView } from "@nexa-ui/core";
import { FilterBar } from "@nexa-ui/react";
import { useState } from "react";
import { ORDERS, ORDER_COLUMNS } from "../app-data";

const views: FilterBarView[] = [
  { value: "all", label: "All orders" },
  { value: "todo", label: "To do", filters: { status: ["Open", "Late"] } },
  { value: "big", label: "Above 100", filters: { amount: { min: 100 } } },
];

export default function FilterBarViewsDemo() {
  const [state, setState] = useState<Partial<DataTableState>>({});
  const left = filterRows(ORDERS, ORDER_COLUMNS, state);
  return (
    <div>
      <FilterBar
        columns={ORDER_COLUMNS}
        data={ORDERS}
        views={views}
        count={left.length}
        state={state}
        onStateChange={setState}
      />
      <ul>
        {left.map((order) => (
          <li key={order.id}>
            {order.customer}: {order.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
