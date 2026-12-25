import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TODAY, TRANSACTIONS } from "./finance-samples";
import { TransactionDetails } from "./transaction-details";
import { TransactionList } from "./transaction-list";

const meta = {
  title: "Finance/TransactionList",
  component: TransactionList,
  args: { transactions: TRANSACTIONS, today: TODAY },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransactionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithTotalsPerDay: Story = { args: { showTotals: true } };
/** Press one to see the details. */
export const OpenOne: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(TRANSACTIONS[2]!);
    return (
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
          alignItems: "start",
        }}
      >
        <TransactionList {...args} selected={open.id} onSelect={setOpen} />
        <TransactionDetails transaction={open} variant="elevated" />
      </div>
    );
  },
};
export const HiddenAmounts: Story = { args: { hideAmounts: true, showTotals: true } };
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { transactions: [] } };
export const Elevated: Story = { args: { variant: "elevated" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
