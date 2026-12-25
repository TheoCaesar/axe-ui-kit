import { AccountPicker } from "@nexa-ui/react";
import { ACCOUNTS } from "../../examples/finance-data";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { label: text("From"), size: oneOf(["sm", "md", "lg"], "md"), disabled: bool() },
  always: ["label"],
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <AccountPicker accounts={ACCOUNTS} defaultValue="daily" locale="en" fullWidth {...props} />
    </div>
  ),
  react: (a) => `<AccountPicker accounts={accounts}${a} />`,
  angular: (a) => `<nexa-account-picker [accounts]="accounts" [(value)]="from"${a} />`,
} satisfies PlaygroundSpec;
