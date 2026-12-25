import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountNumberInput } from "./account-number-input";
import { IBAN } from "./finance-samples";

const meta = {
  title: "Finance/AccountNumberInput",
  component: AccountNumberInput,
  args: { label: "IBAN", helperText: "Such as NL91 ABNA 0417 1643 00", fullWidth: true },
  decorators: [(Story) => <div style={{ width: "min(340px, 100vw - 2rem)" }}>{Story()}</div>],
} satisfies Meta<typeof AccountNumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Change one digit and leave the field: it finds the mistake. */
export const Default: Story = { args: { defaultValue: IBAN } };
export const WithAMistake: Story = { args: { defaultValue: "NL91ABNA0417164301" } };
export const OnlySomeCountries: Story = {
  args: { countries: ["NL", "BE", "DE"], defaultValue: "GB29NWBK60161331926819" },
};
export const AccountNumber: Story = {
  args: { type: "account", digits: 10, label: "Account number", helperText: "10 digits" },
};
