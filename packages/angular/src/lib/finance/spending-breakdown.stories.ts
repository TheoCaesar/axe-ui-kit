import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { SPENDING } from "./finance-samples";
import { show } from "./finance-story";
import { NexaSpendingBreakdown } from "./spending-breakdown";

const moduleMetadata = { imports: [NexaSpendingBreakdown] };
const meta: Meta = {
  title: "Finance/SpendingBreakdown",
  args: { label: "Spending in December", items: SPENDING, currency: "EUR" },
  argTypes: {
    chart: { control: "select", options: ["donut", "bar", "none"] },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
  render: show("nexa-spending-breakdown", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Bar: Story = {
  args: { chart: "bar" },
  render: show("nexa-spending-breakdown", { ...moduleMetadata, around: "max-width: 420px" }),
};
export const ChooseACategory: Story = {
  render: show("nexa-spending-breakdown", {
    ...moduleMetadata,
    props: () => ({ category: "groceries" }),
    more: `pressable [selected]="category" (pressed)="category = $event.category"`,
  }),
};
/** Any colours you like, per category. */
export const YourOwnColours: Story = {
  args: {
    items: SPENDING.map((one, i) => ({
      ...one,
      color: ["#7c3aed", "#0891b2", "#db2777", "#ca8a04", "#16a34a"][i],
    })),
  },
};
export const Empty: Story = { args: { items: [] } };
