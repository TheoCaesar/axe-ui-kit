import { TransactionDetails } from "@nexa-ui/react";
import { TRANSACTIONS } from "../finance-data";

const failed = TRANSACTIONS.find((one) => one.status === "failed")!;

export default function Failed() {
  return <TransactionDetails transaction={failed} locale="en" style={{ width: "min(340px, 80vw)" }} />;
}
