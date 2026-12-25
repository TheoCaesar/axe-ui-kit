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
export const OnlyTheTable: Story = { args: { hideSummary: true } };
export const AnExtraColumn: Story = {
  args: { columns: [{ id: "reference", header: "Reference", accessor: (row) => row.reference ?? "" }] },
};
