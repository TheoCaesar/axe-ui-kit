import type { Meta, StoryObj } from "@storybook/react-vite";
import { AmountInput } from "./amount-input";

const meta = {
  title: "Finance/AmountInput",
  component: AmountInput,
  args: { label: "Amount", defaultValue: 25 },
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof AmountInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ChooseTheCurrency: Story = { args: { currencies: ["EUR", "USD", "GBP", "JPY"] } };
/** Type more than 1,250. */
export const NotMoreThanYouHave: Story = { args: { available: 1250, defaultValue: 1300 } };
export const NoDecimalsInYen: Story = { args: { currency: "JPY", defaultValue: 5000 } };
export const Disabled: Story = { args: { disabled: true } };
