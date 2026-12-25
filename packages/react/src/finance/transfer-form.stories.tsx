import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ACCOUNTS, PAYEES, wait } from "./finance-samples";
import { TransferForm } from "./transfer-form";

const meta = {
  title: "Finance/TransferForm",
  component: TransferForm,
  args: { accounts: ACCOUNTS, payees: PAYEES, onSubmit: () => wait(), style: { maxWidth: 480 } },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransferForm>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Fill it in, look at it once more, and send. No money moves. */
export const Default: Story = {};
export const FilledIn: Story = {
  args: { defaultValue: { from: "daily", to: "ada", amount: 250, reference: "Invoice 118" } },
};
export const WithAFeeAndALimit: Story = {
  args: { max: 1000, getFee: () => 1.5, defaultValue: { from: "daily", to: "ada", amount: 250 } },
};
export const SendingFails: Story = {
  args: {
    defaultValue: { from: "daily", to: "ada", amount: 250 },
    onSubmit: async () => {
      await wait();
      throw new Error("The other bank doesn't answer. No money was sent.");
    },
  },
};
