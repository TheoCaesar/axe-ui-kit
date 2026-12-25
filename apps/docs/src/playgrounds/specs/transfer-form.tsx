import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TransferForm } from "@nexa-ui/react";
import { ACCOUNTS, PAYEES, wait } from "../../examples/finance-data";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    hideDate: bool(),
    max: number(5000, 100, 5000, 100),
  },
  wide: true,
  render: (props) => (
    <TransferForm accounts={ACCOUNTS} payees={PAYEES} onSubmit={() => wait()} locale="en" {...props} />
  ),
  react: (a) => `<TransferForm accounts={accounts} payees={payees} onSubmit={send}${a} />`,
  angular: (a) => `<nexa-transfer-form [accounts]="accounts" [payees]="payees" [send]="send"${a} />`,
} satisfies PlaygroundSpec;
