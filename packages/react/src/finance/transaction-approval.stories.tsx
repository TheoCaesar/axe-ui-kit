import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Dialog, DialogContent } from "../dialog/dialog";
import { isRightCode, wait } from "./finance-samples";
import { TransactionApproval } from "./transaction-approval";

const meta = {
  title: "Finance/TransactionApproval",
  component: TransactionApproval,
  args: {
    amount: 250,
    currency: "EUR",
    sentTo: "+31 •••• 78",
    items: [
      { label: "To", value: "Ada Lovelace" },
      { label: "From", value: "Daily account" },
    ],
    onApprove: async (code) => {
      await wait();
      return isRightCode(code);
    },
    onResend: () => wait(300),
    resendAfter: 15,
  },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
} satisfies Meta<typeof TransactionApproval>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Any code is right, except one that begins with a zero. */
export const Default: Story = {};
export const InADialog: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Pay €250</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent size="sm" aria-label="Approve this payment">
            <TransactionApproval {...args} variant="plain" onReject={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </>
    );
  },
};
export const TheCodeIsTooOld: Story = { args: { expiresIn: 5 } };
