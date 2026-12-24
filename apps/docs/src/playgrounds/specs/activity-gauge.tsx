import { CHART_LEGENDS } from "@nexa-ui/core";
import { ActivityGauge } from "@nexa-ui/react";
import { bool, colors, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

const rings = [
  { label: "Move", value: 420, max: 500 },
  { label: "Exercise", value: 24, max: 30 },
  { label: "Stand", value: 7, max: 12 },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Move", "Exercise", "Stand"]),
    centerValue: text("78%"),
    centerLabel: text("of your goals"),
    thickness: number(18, 6, 28),
    legend: oneOf(CHART_LEGENDS, "auto"),
    showLabel: bool(),
    bordered: bool(),
  },
  always: ["centerValue", "centerLabel"],
  wide: true,
  render: (props) => <ActivityGauge label="Activity today" data={rings} {...props} />,
  react: (a) => `<ActivityGauge label="Activity today" data={rings}${a} />`,
  angular: (a) => `<nexa-activity-gauge label="Activity today" [data]="rings"${a} />`,
} satisfies PlaygroundSpec;
