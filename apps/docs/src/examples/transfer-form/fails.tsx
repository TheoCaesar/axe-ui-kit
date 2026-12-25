import { TransferForm } from "@nexa-ui/react";
import { ACCOUNTS, PAYEES, wait } from "../finance-data";

export default function Fails() {
  return (
    <TransferForm
      locale="en"
      accounts={ACCOUNTS}
      payees={PAYEES}
      max={1000}
      getFee={() => 1.5}
      defaultValue={{ from: "daily", to: "ada", amount: 250, reference: "Invoice 118" }}
      onSubmit={async () => {
        await wait();
        throw new Error("The other bank doesn't answer. No money was sent.");
      }}
    />
  );
}
