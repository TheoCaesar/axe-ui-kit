import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { AccountCard } from "./account-card";
import { ACCOUNTS } from "./finance-samples";
import { Sparkline } from "./sparkline";

const meta = {
  title: "Finance/AccountCard",
  component: AccountCard,
  args: { account: ACCOUNTS[0]! },
  decorators: [(Story) => <div style={{ width: "min(320px, 100vw - 2rem)" }}>{Story()}</div>],
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
} satisfies Meta<typeof AccountCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const HiddenBalance: Story = { args: { hideBalance: true } };
export const WithChartAndButtons: Story = {
  args: {
    variant: "elevated",
    chart: <Sparkline data={[1900, 2100, 1800, 2050, 2480]} variant="area" />,
    children: (
      <>
        <Button size="sm">Transfer</Button>
        <Button size="sm" variant="secondary">
          Statement
        </Button>
      </>
    ),
  },
};
/** The whole card is a button. */
export const ChooseOne: Story = {
  parameters: { layout: "padded" },
  render: function Render(args) {
    const [id, setId] = useState("daily");
    return (
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))" }}>
        {ACCOUNTS.map((account) => (
          <AccountCard
            key={account.id}
            {...args}
            style={undefined}
            account={account}
            selected={account.id === id}
            onSelect={() => setId(account.id)}
          />
        ))}
      </div>
    );
  },
};
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
