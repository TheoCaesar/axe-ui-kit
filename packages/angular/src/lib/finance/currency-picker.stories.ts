import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaCurrencyPicker } from "./currency-picker";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaCurrencyPicker] };
const meta: Meta = {
  title: "Finance/CurrencyPicker",
  args: { label: "Currency", value: "EUR" },
  argTypes: { locale: { control: "select", options: ["en", "nl", "de", "fr", "ja"] } },
  render: show("nexa-currency-picker", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** Search for "dollar", "¥" or "Kenya". */
export const Default: Story = {};
export const WithoutFlags: Story = { args: { hideFlags: true } };
export const OnlyAFew: Story = { args: { currencies: ["EUR", "USD", "GBP"] } };
export const InDutch: Story = { args: { locale: "nl", label: "Valuta" } };
