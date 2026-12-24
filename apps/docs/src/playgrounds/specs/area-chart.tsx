import { CHART_CURVES, CHART_STACKS } from "@nexa-ui/core";
import { AreaChart } from "@nexa-ui/react";
import { bool, colors, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const rows = [
  { day: "Mon", search: 420, social: 210, email: 90 },
  { day: "Tue", search: 480, social: 190, email: 240 },
  { day: "Wed", search: 510, social: 260, email: 120 },
  { day: "Thu", search: 470, social: 310, email: 80 },
  { day: "Fri", search: 390, social: 350, email: 70 },
];
const series = [
  { key: "search", label: "Search" },
  { key: "social", label: "Social media" },
  { key: "email", label: "Email" },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Search", "Social media", "Email"]),
    stack: oneOf(CHART_STACKS, "stacked"),
    curve: oneOf(CHART_CURVES, "linear"),
    dots: bool(),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  always: ["stack"],
  wide: true,
  render: (props) => <AreaChart label="Visitors per day" data={rows} x="day" series={series} {...props} />,
  react: (a) => `<AreaChart label="Visitors per day" data={rows} x="day" series={series}${a} />`,
  angular: (a) => `<nexa-area-chart label="Visitors per day" [data]="rows" x="day" [series]="series"${a} />`,
} satisfies PlaygroundSpec;
