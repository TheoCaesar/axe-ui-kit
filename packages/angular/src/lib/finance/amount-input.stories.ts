import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAmountInput } from "./amount-input";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaAmountInput] };
const meta: Meta = {
  title: "Finance/AmountInput",
  args: { label: "Amount", value: 25 },
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] } },
  render: show("nexa-amount-input", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const ChooseTheCurrency: Story = { args: { currencies: ["EUR", "USD", "GBP", "JPY"] } };
/** Type more than 1,250. */
export const NotMoreThanYouHave: Story = { args: { available: 1250, value: 1300 } };
export const NoDecimalsInYen: Story = { args: { currency: "JPY", value: 5000 } };
export const Disabled: Story = { args: { disabled: true } };
