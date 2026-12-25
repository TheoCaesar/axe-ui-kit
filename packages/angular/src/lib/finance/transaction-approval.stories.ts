import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_DIALOG } from "../dialog/dialog";
import { isRightCode, wait } from "./finance-samples";
import { bind, show } from "./finance-story";
import { NexaTransactionApproval } from "./transaction-approval";

const moduleMetadata = { imports: [NexaTransactionApproval, NexaButton, ...NEXA_DIALOG] };
const meta: Meta = {
  title: "Finance/TransactionApproval",
  args: {
    amount: 250,
    currency: "EUR",
    sentTo: "+31 •••• 78",
    items: [
      { label: "To", value: "Ada Lovelace" },
      { label: "From", value: "Daily account" },
    ],
    approve: async (code: string) => {
      await wait();
      return isRightCode(code);
    },
    resend: () => wait(300),
    resendAfter: 15,
  },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  render: show("nexa-transaction-approval", { ...moduleMetadata, around: "width: min(380px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

/** Any code is right, except one that begins with a zero. */
export const Default: Story = {};
export const InADialog: Story = {
  render: (args) => ({
    props: { ...args, open: false },
    moduleMetadata,
    template: `<button nexaButton (click)="open = true">Pay €250</button>
  <nexa-dialog size="sm" ariaLabel="Approve this payment" [(open)]="open"><nexa-transaction-approval ${bind(args)} variant="plain" rejectable (rejected)="open = false" /></nexa-dialog>`,
  }),
};
export const TheCodeIsTooOld: Story = { args: { expiresIn: 5 } };
