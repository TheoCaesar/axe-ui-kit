import { FILTER_BAR_LABELS, SURFACE_VARIANTS, filterRows } from "@nexa-ui/core";
import type { DataTableColumn, DataTableState } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { DataTable } from "../data-table/data-table";
import { FilterBar, type FilterBarProps } from "./filter-bar";

interface Order {
  id: string;
  customer: string;
  status: string;
  amount: number;
  date: string;
}
const ORDERS: Order[] = [
  { id: "1041", customer: "Ada Lovelace", status: "Paid", amount: 120, date: "2026-12-01" },
  { id: "1042", customer: "Alan Turing", status: "Open", amount: 80, date: "2026-12-04" },
  { id: "1043", customer: "Grace Hopper", status: "Paid", amount: 310, date: "2026-12-09" },
  { id: "1044", customer: "Katherine Johnson", status: "Late", amount: 45, date: "2026-11-12" },
  { id: "1045", customer: "Margaret Hamilton", status: "Open", amount: 990, date: "2026-12-18" },
];
const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  { id: "customer", header: "Customer", filter: "text" },
  { id: "status", header: "Status", filter: "select" },
  { id: "amount", header: "Amount", filter: "number", align: "end" },
  { id: "date", header: "Date", filter: "date" },
];

/** With the table below it. Both have the same columns and the same state. */
function WithTable(props: Partial<FilterBarProps<Order>>) {
  const [state, setState] = useState<Partial<DataTableState>>({});
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <FilterBar
        {...props}
        columns={COLUMNS}
        data={ORDERS}
        state={state}
        onStateChange={setState}
        count={filterRows(ORDERS, COLUMNS, state).length}
      />
      <DataTable
        caption="Orders"
        filterDisplay="none"
        columns={COLUMNS}
        data={ORDERS}
        getRowId={(row) => row.id}
        state={state}
        onStateChange={setState}
      />
    </div>
  );
}

const meta = {
  title: "Components/FilterBar",
  parameters: { layout: "padded" },
  args: { size: "md", variant: "plain", bordered: false, search: true },
  argTypes: {
    variant: { control: "select", options: SURFACE_VARIANTS },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (args) => <WithTable {...args} />,
} satisfies Meta<Partial<FilterBarProps<Order>>>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Press "Filter", and choose one. */
export const AboveATable: Story = {};
/** These are always on screen. The others come from the button. */
export const PinnedFilters: Story = { args: { pinned: ["status", "date"] } };
export const SavedFilters: Story = {
  args: {
    views: [
      { value: "all", label: "All orders" },
      { value: "open", label: "To do", filters: { status: ["Open", "Late"] } },
      { value: "big", label: "Above 100", filters: { amount: { min: 100 } } },
    ],
  },
};
export const ButtonsAtTheEnd: Story = {
  args: {
    variant: "filled",
    children: (
      <Button size="sm" onClick={() => alert("Exported")}>
        Export
      </Button>
    ),
  },
};
/** The same rows, in a list of your own. */
export const AboveYourOwnList: Story = {
  render: function Own(args) {
    const [state, setState] = useState<Partial<DataTableState>>({});
    const left = filterRows(ORDERS, COLUMNS, state);
    return (
      <>
        <FilterBar
          {...args}
          columns={COLUMNS}
          data={ORDERS}
          state={state}
          onStateChange={setState}
          count={left.length}
        />
        <ul>
          {left.map((order) => (
            <li key={order.id}>
              {order.customer}: {order.status}
            </li>
          ))}
        </ul>
      </>
    );
  },
};
export const InDutch: Story = {
  args: {
    locale: "nl-NL",
    labels: { ...FILTER_BAR_LABELS, search: "Zoeken", addFilter: "Filteren", clearFilters: "Wis alles" },
  },
};
