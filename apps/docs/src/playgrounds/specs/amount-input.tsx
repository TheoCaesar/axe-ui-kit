import { AmountInput } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Amount"),
    currency: oneOf(["EUR", "USD", "GBP", "JPY", "KES"], "EUR"),
    size: oneOf(["sm", "md", "lg"], "md"),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <AmountInput locale="en" {...props} />,
  react: (a) => `<AmountInput${a} />`,
  angular: (a) => `<nexa-amount-input${a} />`,
} satisfies PlaygroundSpec;
