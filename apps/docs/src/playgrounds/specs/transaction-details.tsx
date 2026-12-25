import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TransactionDetails } from "@nexa-ui/react";
import { TRANSACTIONS } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { variant: oneOf(FINANCE_VARIANTS, "filled"), bordered: bool(), receipt: bool() },
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <TransactionDetails transaction={TRANSACTIONS[1]!} locale="en" {...props} />
    </div>
  ),
  react: (a) => `<TransactionDetails transaction={transaction}${a} />`,
  angular: (a) => `<nexa-transaction-details [transaction]="transaction"${a} />`,
} satisfies PlaygroundSpec;
