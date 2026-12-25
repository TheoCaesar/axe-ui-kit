import { FINANCE_VARIANTS, RATE_TICKER_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TICKER } from "./finance-samples";
import { RateTicker } from "./rate-ticker";

const meta = {
  title: "Finance/RateTicker",
  component: RateTicker,
  args: { items: TICKER },
  argTypes: {
    layout: { control: "select", options: RATE_TICKER_VARIANTS },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof RateTicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Point at it to stop it, or press pause. */
export const Default: Story = {};
export const Row: Story = { args: { layout: "row" } };
export const Grid: Story = { args: { layout: "grid" } };
export const PressARate: Story = {
  args: { layout: "grid" },
  render: function Render(args) {
    const [chosen, setChosen] = useState("");
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <RateTicker {...args} onSelect={(item) => setChosen(item.label)} />
        <span>{chosen ? `You chose ${chosen}.` : "Press a rate."}</span>
      </div>
    );
  },
};
