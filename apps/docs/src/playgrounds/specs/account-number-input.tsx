import { AccountNumberInput } from "@nexa-ui/react";
import { IBAN } from "../../examples/finance-data";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { label: text("IBAN"), size: oneOf(["sm", "md", "lg"], "md"), disabled: bool() },
  always: ["label"],
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <AccountNumberInput defaultValue={IBAN} fullWidth {...props} />
    </div>
  ),
  react: (a) => `<AccountNumberInput${a} />`,
  angular: (a) => `<nexa-account-number-input [(value)]="iban"${a} />`,
} satisfies PlaygroundSpec;
