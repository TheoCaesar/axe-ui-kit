import { CHART_CURVES } from "@nexa-ui/core";
import { LineChart } from "@nexa-ui/react";
import { bool, colors, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const rows = [
  { month: "Jan", revenue: 42000, costs: 29000 },
  { month: "Feb", revenue: 38500, costs: 31000 },
  { month: "Mar", revenue: 51200, costs: 30400 },
  { month: "Apr", revenue: 47800, costs: 33900 },
  { month: "May", revenue: 58300, costs: 35100 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Revenue", "Costs"]),
    curve: oneOf(CHART_CURVES, "linear"),
    dots: bool(),
    endLabels: bool(),
    patterns: bool(),
    grid: bool(true),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <LineChart label="Money per month" data={rows} x="month" series={series} {...props} />,
  react: (a) => `<LineChart label="Money per month" data={rows} x="month" series={series}${a} />`,
  angular: (a) => `<nexa-line-chart label="Money per month" [data]="rows" x="month" [series]="series"${a} />`,
} satisfies PlaygroundSpec;
