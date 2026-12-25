import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { ACCOUNTS, PAYEES, wait } from "./finance-samples";
import { show } from "./finance-story";
import { NexaTransferForm } from "./transfer-form";

const moduleMetadata = { imports: [NexaTransferForm] };
const meta: Meta = {
  title: "Finance/TransferForm",
  args: { accounts: ACCOUNTS, payees: PAYEES, send: () => wait() },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
  render: show("nexa-transfer-form", { ...moduleMetadata, around: "max-width: 480px" }),
};
export default meta;
type Story = StoryObj;

/** Fill it in, look at it once more, and send. No money moves. */
export const Default: Story = {};
export const FilledIn: Story = {
  args: { value: { from: "daily", to: "ada", amount: 250, reference: "Invoice 118" } },
};
export const WithAFeeAndALimit: Story = {
  args: { max: 1000, getFee: () => 1.5, value: { from: "daily", to: "ada", amount: 250 } },
};
export const SendingFails: Story = {
  args: {
    value: { from: "daily", to: "ada", amount: 250 },
    send: async () => {
      await wait();
      throw new Error("The other bank doesn't answer. No money was sent.");
    },
  },
};
