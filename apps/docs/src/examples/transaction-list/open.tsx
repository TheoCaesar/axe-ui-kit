import { TransactionDetails, TransactionList } from "@nexa-ui/react";
import { useState } from "react";
import { TODAY, TRANSACTIONS } from "../finance-data";

export default function Open() {
  const [open, setOpen] = useState(TRANSACTIONS[2]!);
  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        alignItems: "start",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 17rem), 1fr))",
      }}
    >
      <TransactionList
        transactions={TRANSACTIONS}
        today={TODAY}
        locale="en"
        showTotals
        selected={open.id}
        onSelect={setOpen}
      />
      <TransactionDetails transaction={open} locale="en" variant="elevated" />
    </div>
  );
}
