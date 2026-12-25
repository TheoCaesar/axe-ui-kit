import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { AccountCard } from "@nexa-ui/react";
import { ACCOUNTS } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    hideBalance: bool(),
    shortAmounts: bool(),
    uppercase: bool(true),
    selected: bool(),
  },
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <AccountCard account={ACCOUNTS[0]!} locale="en" {...props} />
    </div>
  ),
  react: (a) => `<AccountCard account={account}${a} />`,
  angular: (a) => `<nexa-account-card [account]="account"${a} />`,
} satisfies PlaygroundSpec;
