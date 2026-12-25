import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { LoanCalculator } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    currency: oneOf(["EUR", "USD", "GBP", "KES"], "EUR"),
    fixedRate: bool(),
    hideType: bool(),
    hideChart: bool(),
    hideSchedule: bool(),
  },
  always: ["currency"],
  wide: true,
  render: (props) => <LoanCalculator locale="en" {...props} />,
  react: (a) => `<LoanCalculator${a} />`,
  angular: (a) => `<nexa-loan-calculator${a} />`,
} satisfies PlaygroundSpec;
