import type { Meta, StoryObj } from "@storybook/react-vite";
import { TRANSACTIONS } from "./finance-samples";
import { StatementTable } from "./statement-table";

const meta = {
  title: "Finance/StatementTable",
  component: StatementTable,
  args: { transactions: TRANSACTIONS, openingBalance: 1535, currency: "EUR" },
  parameters: { layout: "padded" },
} satisfies Meta<typeof StatementTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SearchAndExport: Story = { args: { showSearch: true, showExport: true } };
/** Everything of the DataTable: drag, pin and resize columns, filter on a period, and only the rows scroll. */
export const AllOptions: Story = {
  args: {
    reorderable: true,
    resizable: true,
    pinnable: true,
    columnMenu: true,
    scrollBody: true,
    showSearch: true,
    showColumns: true,
    showExport: true,
    showTotals: true,
  },
};
/** The date is pinned at the start and the balance at the end. Make the window small, and scroll sideways. */
export const PinnedColumns: Story = {
  args: { pinnable: true, columnMenu: true, defaultState: { pinned: { start: ["date"], end: ["balance"] } } },
};
export const FiltersInARow: Story = { args: { filterDisplay: "row" } };
export const OnlyTheTable: Story = { args: { hideSummary: true } };
export const AnExtraColumn: Story = {
  args: { columns: [{ id: "reference", header: "Reference", accessor: (row) => row.reference ?? "" }] },
};
