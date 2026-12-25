import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaBudgetBar } from "./budget-bar";
import { bind, show } from "./finance-story";

const moduleMetadata = { imports: [NexaBudgetBar] };
const meta: Meta = {
  title: "Finance/BudgetBar",
  args: { label: "Groceries", spent: 212, limit: 400, currency: "EUR" },
  argTypes: {
    color: { control: "color" },
    elapsed: { control: { type: "range", min: 0, max: 1, step: 0.05 } },
  },
  parameters: { layout: "padded" },
  render: show("nexa-budget-bar", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const EnoughAlmostAndTooMuch: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div style="display: grid; gap: 20px">
   <nexa-budget-bar ${bind(args)} />
   <nexa-budget-bar ${bind(args, "label", "spent", "limit")} label="Restaurants" [spent]="182" [limit]="200" />
   <nexa-budget-bar ${bind(args, "label", "spent", "limit")} label="Shopping" [spent]="158" [limit]="120" />
 </div>`,
  }),
};
/** The line shows how much of the month is over. */
export const ComparedWithTheMonth: Story = { args: { elapsed: 0.75 } };
export const Compact: Story = { args: { compact: true, label: "Daily limit" } };
/** €1.8K. Turn `uppercase` off for €1.8k. */
export const ShortAmounts: Story = {
  args: { spent: 1800, limit: 2500, shortAmounts: true, uppercase: true },
};
export const YourOwnColour: Story = { args: { color: "#7c3aed" } };
