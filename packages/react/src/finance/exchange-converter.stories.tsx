import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExchangeConverter } from "./exchange-converter";
import { RATES } from "./finance-samples";

const meta = {
  title: "Finance/ExchangeConverter",
  component: ExchangeConverter,
  args: { rates: RATES, updated: "24 December, 09:30" },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ExchangeConverter>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Both sides can be filled in. */
export const Default: Story = {};
export const WithAFee: Story = { args: { getFee: (amount) => Math.max(1, amount * 0.005) } };
export const Elevated: Story = { args: { variant: "elevated" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
