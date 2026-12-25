import { Button, Dialog, DialogContent, TransactionApproval } from "@nexa-ui/react";
import { useState } from "react";
import { isRightCode, wait } from "../finance-data";

export default function InDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Pay €250</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm" aria-label="Approve this payment">
          <TransactionApproval
            variant="plain"
            amount={250}
            locale="en"
            items={[{ label: "To", value: "Ada Lovelace" }]}
            sentTo="+31 •••• 78"
            onApprove={async (code) => {
              await wait(); // Ask your server here.
              return isRightCode(code);
            }}
            onResend={() => wait(300)}
            onReject={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
