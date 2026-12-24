import { WaterfallChart } from "@nexa-ui/react";
import { bool, colors, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const steps = [
  { label: "Sales", value: 90 },
  { label: "Services", value: 24 },
  { label: "Income", total: true },
  { label: "Salaries", value: -46 },
  { label: "Rent", value: -12 },
  { label: "Profit", total: true },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["More", "Less", "Total"], ["success", "danger", "primary"]),
    showValues: bool(true),
    goodWhen: oneOf(["up", "down"], "up"),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <WaterfallChart label="From income to profit" data={steps} {...props} />,
  react: (a) => `<WaterfallChart label="From income to profit" data={steps}${a} />`,
  angular: (a) => `<nexa-waterfall-chart label="From income to profit" [data]="steps"${a} />`,
} satisfies PlaygroundSpec;
