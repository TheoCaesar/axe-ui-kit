import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAccountPicker } from "./account-picker";
import { ACCOUNTS } from "./finance-samples";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaAccountPicker] };
const meta: Meta = {
  title: "Finance/AccountPicker",
  args: { label: "From", accounts: ACCOUNTS, value: "daily", fullWidth: true },
  render: show("nexa-account-picker", { ...moduleMetadata, around: "width: min(340px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
/** Accounts with less than 1,000 can't be chosen. */
export const EnoughForThisAmount: Story = { args: { amount: 1000 } };
export const NothingChosen: Story = { args: { value: null } };
export const WithAnError: Story = { args: { value: null, invalid: true, errorText: "Choose an account." } };
