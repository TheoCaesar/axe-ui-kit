import { AMOUNT_COLORS, AMOUNT_SIZES, MONEY_SIGNS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Switch } from "../switch/switch";
import { Amount } from "./amount";

const meta = {
  title: "Finance/Amount",
  component: Amount,
  args: { value: 1234.56, currency: "EUR" },
  argTypes: {
    size: { control: "select", options: AMOUNT_SIZES },
    color: { control: "select", options: AMOUNT_COLORS },
    sign: { control: "select", options: MONEY_SIGNS },
    currency: { control: "select", options: ["EUR", "USD", "GBP", "JPY", "KES"] },
    locale: { control: "select", options: ["en", "nl", "de", "fr", "ja"] },
  },
} satisfies Meta<typeof Amount>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 12 }}>
      {AMOUNT_SIZES.map((size) => (
        <Amount key={size} {...args} size={size} smallCents={size === "xl"} />
      ))}
    </div>
  ),
};
/** Money in is green. Money out stays black: most lines are money out. */
export const InAndOut: Story = {
  args: { sign: "always", color: "income" },
  render: (args) => (
    <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
      <Amount {...args} value={3150} />
      <Amount {...args} value={-42.8} />
      <Amount {...args} value={-129} crossed />
    </div>
  ),
};
export const Currencies: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
      {["EUR", "USD", "JPY", "KES", "KWD"].map((currency) => (
        <Amount key={currency} {...args} currency={currency} />
      ))}
    </div>
  ),
};
export const HideTheBalance: Story = {
  args: { size: "xl" },
  render: function Render(args) {
    const [hidden, setHidden] = useState(true);
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <Amount {...args} hidden={hidden} />
        <Switch checked={hidden} onCheckedChange={setHidden}>
          Hide my balance
        </Switch>
      </div>
    );
  },
};
export const Compact: Story = { args: { value: 1_250_000, compact: true, uppercase: true, size: "lg" } };
