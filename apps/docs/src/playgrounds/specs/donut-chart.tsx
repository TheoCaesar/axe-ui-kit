import { CHART_LEGENDS, PIE_CHART_VALUES } from "@nexa-ui/core";
import { DonutChart } from "@nexa-ui/react";
import { bool, colors, oneOf, text } from "../controls";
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
    centerValue: text("11,050"),
    centerLabel: text("Visitors"),
    showValues: oneOf(PIE_CHART_VALUES, "none"),
    legend: oneOf(CHART_LEGENDS, "auto"),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  always: ["centerValue", "centerLabel", "showValues"],
  wide: true,
  render: (props) => <DonutChart label="Where visitors come from" data={traffic} {...props} />,
  react: (a) => `<DonutChart label="Where visitors come from" data={traffic}${a} />`,
  angular: (a) => `<nexa-donut-chart label="Where visitors come from" [data]="traffic"${a} />`,
} satisfies PlaygroundSpec;
