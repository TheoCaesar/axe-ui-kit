import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { TRANSACTIONS } from "./finance-samples";
import { TransactionDetails } from "./transaction-details";

const meta = {
  title: "Finance/TransactionDetails",
  component: TransactionDetails,
  args: { transaction: TRANSACTIONS[1]! },
  decorators: [(Story) => <div style={{ width: "min(360px, 100vw - 2rem)" }}>{Story()}</div>],
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
} satisfies Meta<typeof TransactionDetails>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Receipt: Story = {
  args: {
    receipt: true,
    brand: "Nexa Bank",
    items: [{ label: "Paid with", value: "Card •••• 4242" }],
    actions: (
      <Button size="sm" onClick={() => window.print()}>
        Print
      </Button>
    ),
  },
};
export const Failed: Story = { args: { transaction: TRANSACTIONS[5]! } };
