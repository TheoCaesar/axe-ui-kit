import { BudgetBar } from "@nexa-ui/react";
import { bool, color, number, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Groceries"),
    spent: number(212, 0, 600),
    limit: number(400, 50, 1000, 10),
    color: color(),
    elapsed: number(0, 0, 1, 0.05),
    compact: bool(),
    shortAmounts: bool(),
    uppercase: bool(true),
  },
  always: ["label", "spent", "limit"],
  wide: true,
  render: (props) => <BudgetBar currency="EUR" locale="en" {...props} />,
  react: (a) => `<BudgetBar currency="EUR"${a} />`,
  angular: (a) => `<nexa-budget-bar currency="EUR"${a} />`,
} satisfies PlaygroundSpec;
