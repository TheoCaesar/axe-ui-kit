import { PayeePicker } from "@nexa-ui/react";
import { PAYEES } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { showRecent: bool(true), size: oneOf(["sm", "md", "lg"], "md"), disabled: bool() },
  always: ["showRecent"],
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <PayeePicker payees={PAYEES} fullWidth {...props} />
    </div>
  ),
  react: (a) => `<PayeePicker payees={payees}${a} />`,
  angular: (a) => `<nexa-payee-picker [payees]="payees" [(value)]="to"${a} />`,
} satisfies PlaygroundSpec;
