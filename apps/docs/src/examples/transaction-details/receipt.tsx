import { Button, TransactionDetails } from "@nexa-ui/react";
import { TRANSACTIONS } from "../finance-data";

export default function Receipt() {
  return (
    <TransactionDetails
      receipt
      brand="Nexa Bank"
      locale="en"
      transaction={TRANSACTIONS[1]!}
      items={[{ label: "Paid with", value: "Card •••• 4242" }]}
      actions={
        <Button size="sm" onClick={() => window.print()}>
          Print
        </Button>
      }
    />
  );
}
