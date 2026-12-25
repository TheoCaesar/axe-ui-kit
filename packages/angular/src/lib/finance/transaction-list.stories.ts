import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TODAY, TRANSACTIONS } from "./finance-samples";
import { bind, show } from "./finance-story";
import { NexaTransactionDetails } from "./transaction-details";
import { NEXA_TRANSACTION_LIST } from "./transaction-list";

const moduleMetadata = { imports: [...NEXA_TRANSACTION_LIST, NexaTransactionDetails] };
const meta: Meta = {
  title: "Finance/TransactionList",
  args: { transactions: TRANSACTIONS, today: TODAY },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
  render: show("nexa-transaction-list", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const WithTotalsPerDay: Story = { args: { showTotals: true } };
/** Press one to see the details. */
export const OpenOne: Story = {
  render: (args) => ({
    props: { ...args, open: TRANSACTIONS[2] },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); align-items: start">
   <nexa-transaction-list ${bind(args)} pressable [selected]="open.id" (pressed)="open = $event" />
   <nexa-transaction-details variant="elevated" [transaction]="open" />
 </div>`,
  }),
};
export const HiddenAmounts: Story = { args: { hideAmounts: true, showTotals: true } };
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { transactions: [] } };
export const Elevated: Story = { args: { variant: "elevated" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
