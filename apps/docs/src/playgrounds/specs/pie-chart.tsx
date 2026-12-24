import { CHART_LEGENDS, PIE_CHART_VALUES } from "@nexa-ui/core";
import { PieChart } from "@nexa-ui/react";
import { bool, colors, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const traffic = [
  { label: "Search", value: 5120 },
  { label: "Social media", value: 2840 },
  { label: "Direct", value: 1960 },
  { label: "Email", value: 1130 },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Search", "Social media", "Direct", "Email"]),
    showValues: oneOf(PIE_CHART_VALUES, "percent"),
    legend: oneOf(CHART_LEGENDS, "auto"),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <PieChart label="Where visitors come from" data={traffic} {...props} />,
  react: (a) => `<PieChart label="Where visitors come from" data={traffic}${a} />`,
  angular: (a) => `<nexa-pie-chart label="Where visitors come from" [data]="traffic"${a} />`,
} satisfies PlaygroundSpec;
