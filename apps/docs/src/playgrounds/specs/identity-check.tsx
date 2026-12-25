import { FINANCE_VARIANTS, IDENTITY_STATUSES } from "@nexa-ui/core";
import { IdentityCheck } from "@nexa-ui/react";
import { wait } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    selfie: bool(true),
    status: oneOf(IDENTITY_STATUSES),
  },
  always: ["selfie"],
  wide: true,
  render: (props) => <IdentityCheck onSubmit={() => wait()} {...props} />,
  react: (a) => `<IdentityCheck onSubmit={send}${a} />`,
  angular: (a) => `<nexa-identity-check [send]="send"${a} />`,
} satisfies PlaygroundSpec;
