import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAccountNumberInput } from "./account-number-input";
import { IBAN } from "./finance-samples";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaAccountNumberInput] };
const meta: Meta = {
  title: "Finance/AccountNumberInput",
  args: { label: "IBAN", helperText: "Such as NL91 ABNA 0417 1643 00", fullWidth: true },
  render: show("nexa-account-number-input", { ...moduleMetadata, around: "width: min(340px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

/** Change one digit and leave the field: it finds the mistake. */
export const Default: Story = { args: { value: IBAN } };
export const WithAMistake: Story = { args: { value: "NL91ABNA0417164301" } };
export const OnlySomeCountries: Story = {
  args: { countries: ["NL", "BE", "DE"], value: "GB29NWBK60161331926819" },
};
export const AccountNumber: Story = {
  args: { type: "account", digits: 10, label: "Account number", helperText: "10 digits" },
};
