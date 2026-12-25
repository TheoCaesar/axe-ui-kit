import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { ApprovalTrail } from "@nexa-ui/react";
import { TRAIL } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { variant: oneOf(FINANCE_VARIANTS, "filled"), bordered: bool(), showAvatars: bool() },
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <ApprovalTrail entries={TRAIL} locale="en" {...props} />
    </div>
  ),
  react: (a) => `<ApprovalTrail entries={entries}${a} />`,
  angular: (a) => `<nexa-approval-trail [entries]="entries"${a} />`,
} satisfies PlaygroundSpec;
