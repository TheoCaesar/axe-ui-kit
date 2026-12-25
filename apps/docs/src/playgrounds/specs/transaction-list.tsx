import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TransactionList } from "@nexa-ui/react";
import { TODAY, TRANSACTIONS } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    showTotals: bool(),
    hideAmounts: bool(),
    loading: bool(),
  },
  wide: true,
  render: (props) => <TransactionList transactions={TRANSACTIONS} today={TODAY} locale="en" {...props} />,
  react: (a) => `<TransactionList transactions={transactions}${a} />`,
  angular: (a) => `<nexa-transaction-list [transactions]="transactions"${a} />`,
} satisfies PlaygroundSpec;
