import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { TRANSACTIONS } from "./finance-samples";
import { show } from "./finance-story";
import { NexaTransactionDetails } from "./transaction-details";

const moduleMetadata = { imports: [NexaTransactionDetails, NexaButton] };
const meta: Meta = {
  title: "Finance/TransactionDetails",
  args: { transaction: TRANSACTIONS[1]! },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  render: show("nexa-transaction-details", { ...moduleMetadata, around: "width: min(360px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Receipt: Story = {
  args: { receipt: true, brand: "Nexa Bank", items: [{ label: "Paid with", value: "Card •••• 4242" }] },
  render: show("nexa-transaction-details", {
    ...moduleMetadata,
    around: "width: min(360px, 100vw - 2rem)",
    props: () => ({ print: () => window.print() }),
    inside: `<button nexaButton nexaTransactionAction size="sm" (click)="print()">Print</button>`,
  }),
};
export const Failed: Story = { args: { transaction: TRANSACTIONS[5]! } };
