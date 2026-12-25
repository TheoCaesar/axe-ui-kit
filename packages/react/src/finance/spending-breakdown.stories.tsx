import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SPENDING } from "./finance-samples";
import { SpendingBreakdown } from "./spending-breakdown";

const meta = {
  title: "Finance/SpendingBreakdown",
  component: SpendingBreakdown,
  args: { label: "Spending in December", items: SPENDING, currency: "EUR" },
  argTypes: {
    chart: { control: "select", options: ["donut", "bar", "none"] },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof SpendingBreakdown>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Bar: Story = { args: { chart: "bar", style: { maxWidth: 420 } } };
export const ChooseACategory: Story = {
  render: function Render(args) {
    const [category, setCategory] = useState("groceries");
    return <SpendingBreakdown {...args} selected={category} onSelect={(row) => setCategory(row.category)} />;
  },
};
/** Any colours you like, per category. */
export const YourOwnColours: Story = {
  args: {
    items: SPENDING.map((one, i) => ({
      ...one,
      color: ["#7c3aed", "#0891b2", "#db2777", "#ca8a04", "#16a34a"][i],
    })),
  },
};
export const Empty: Story = { args: { items: [] } };
