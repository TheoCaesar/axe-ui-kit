import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountPicker } from "./account-picker";
import { ACCOUNTS } from "./finance-samples";

const meta = {
  title: "Finance/AccountPicker",
  component: AccountPicker,
  args: { label: "From", accounts: ACCOUNTS, defaultValue: "daily", fullWidth: true },
  decorators: [(Story) => <div style={{ width: "min(340px, 100vw - 2rem)" }}>{Story()}</div>],
} satisfies Meta<typeof AccountPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Accounts with less than 1,000 can't be chosen. */
export const EnoughForThisAmount: Story = { args: { amount: 1000 } };
export const NothingChosen: Story = { args: { defaultValue: null } };
export const WithAnError: Story = {
  args: { defaultValue: null, invalid: true, errorText: "Choose an account." },
};
