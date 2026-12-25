import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { SpendingBreakdown } from "@nexa-ui/react";
import { SPENDING } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    chart: oneOf(["donut", "bar", "none"], "donut"),
    shortAmounts: bool(),
    uppercase: bool(true),
  },
  wide: true,
  render: (props) => (
    <SpendingBreakdown label="Spending in December" items={SPENDING} currency="EUR" locale="en" {...props} />
  ),
  react: (a) => `<SpendingBreakdown label="Spending in December" items={items} currency="EUR"${a} />`,
  angular: (a) =>
    `<nexa-spending-breakdown label="Spending in December" [items]="items" currency="EUR"${a} />`,
} satisfies PlaygroundSpec;
