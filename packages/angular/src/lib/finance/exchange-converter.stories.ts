import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaExchangeConverter } from "./exchange-converter";
import { RATES } from "./finance-samples";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaExchangeConverter] };
const meta: Meta = {
  title: "Finance/ExchangeConverter",
  args: { rates: RATES, updated: "24 December, 09:30" },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
  render: show("nexa-exchange-converter", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** Both sides can be filled in. */
export const Default: Story = {};
export const WithAFee: Story = { args: { getFee: (amount: number) => Math.max(1, amount * 0.005) } };
export const Elevated: Story = { args: { variant: "elevated" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
