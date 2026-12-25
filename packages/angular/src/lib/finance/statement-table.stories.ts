import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type StatementRow } from "@nexa-ui/core";
import { TRANSACTIONS } from "./finance-samples";
import { show } from "./finance-story";
import { NexaStatementTable } from "./statement-table";

const moduleMetadata = { imports: [NexaStatementTable] };
const meta: Meta = {
  title: "Finance/StatementTable",
  args: { transactions: TRANSACTIONS, openingBalance: 1535, currency: "EUR" },
  parameters: { layout: "padded" },
  render: show("nexa-statement-table", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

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
  args: { pinnable: true, columnMenu: true, state: { pinned: { start: ["date"], end: ["balance"] } } },
};
export const FiltersInARow: Story = { args: { filterDisplay: "row" } };
export const OnlyTheTable: Story = { args: { hideSummary: true } };
export const AnExtraColumn: Story = {
  args: {
    columns: [{ id: "reference", header: "Reference", accessor: (row: StatementRow) => row.reference ?? "" }],
  },
};
