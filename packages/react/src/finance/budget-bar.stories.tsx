import type { Meta, StoryObj } from "@storybook/react-vite";
import { BudgetBar } from "./budget-bar";

const meta = {
  title: "Finance/BudgetBar",
  component: BudgetBar,
  args: { label: "Groceries", spent: 212, limit: 400, currency: "EUR" },
  argTypes: {
    color: { control: "color" },
    elapsed: { control: { type: "range", min: 0, max: 1, step: 0.05 } },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof BudgetBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const EnoughAlmostAndTooMuch: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 20 }}>
      <BudgetBar {...args} />
      <BudgetBar {...args} label="Restaurants" spent={182} limit={200} />
      <BudgetBar {...args} label="Shopping" spent={158} limit={120} />
    </div>
  ),
};
/** The line shows how much of the month is over. */
export const ComparedWithTheMonth: Story = { args: { elapsed: 0.75 } };
export const Compact: Story = { args: { compact: true, label: "Daily limit" } };
/** €1.8K. Turn `uppercase` off for €1.8k. */
export const ShortAmounts: Story = {
  args: { spent: 1800, limit: 2500, shortAmounts: true, uppercase: true },
};
export const YourOwnColour: Story = { args: { color: "#7c3aed" } };
