import type { Meta, StoryObj } from "@storybook/react-vite";
import { CurrencyPicker } from "./currency-picker";

const meta = {
  title: "Finance/CurrencyPicker",
  component: CurrencyPicker,
  args: { label: "Currency", defaultValue: "EUR" },
  argTypes: { locale: { control: "select", options: ["en", "nl", "de", "fr", "ja"] } },
} satisfies Meta<typeof CurrencyPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Search for "dollar", "¥" or "Kenya". */
export const Default: Story = {};
export const WithoutFlags: Story = { args: { hideFlags: true } };
export const OnlyAFew: Story = { args: { currencies: ["EUR", "USD", "GBP"] } };
export const InDutch: Story = { args: { locale: "nl", label: "Valuta" } };
