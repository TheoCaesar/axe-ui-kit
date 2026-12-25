import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TransactionApproval } from "@nexa-ui/react";
import { isRightCode, wait } from "../../examples/finance-data";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    amount: number(250, 1, 5000),
    codeLength: number(6, 4, 8),
    sentTo: text("+31 •••• 78"),
  },
  always: ["amount", "sentTo"],
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <TransactionApproval
        currency="EUR"
        items={[{ label: "To", value: "Ada Lovelace" }]}
        onApprove={async (code: string) => {
          await wait();
          return isRightCode(code);
        }}
        onResend={() => wait(300)}
        resendAfter={15}
        locale="en"
        {...props}
      />
    </div>
  ),
  react: (a) => `<TransactionApproval currency="EUR" onApprove={check} onResend={send}${a} />`,
  angular: (a) => `<nexa-transaction-approval currency="EUR" [approve]="check" [resend]="send"${a} />`,
} satisfies PlaygroundSpec;
