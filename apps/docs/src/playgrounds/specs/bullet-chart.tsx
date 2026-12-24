import { BulletChart } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const goals = [
  { label: "Revenue", value: 268, target: 250, ranges: [150, 225, 300] },
  { label: "Profit", value: 84, target: 95, ranges: [60, 90, 120] },
  { label: "New customers", value: 172, target: 200, ranges: [100, 175, 250] },
];
const rangeLabels = ["Poor", "Fair", "Good"];

export default {
  controls: {
    color: oneOf(["primary", "accent", "success"], "primary"),
    showValues: bool(true),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => (
    <BulletChart label="Goals this quarter" data={goals} rangeLabels={rangeLabels} height={200} {...props} />
  ),
  react: (a) =>
    `<BulletChart label="Goals this quarter" data={goals} rangeLabels={rangeLabels} height={200}${a} />`,
  angular: (a) =>
    `<nexa-bullet-chart label="Goals this quarter" [data]="goals" [rangeLabels]="rangeLabels" [height]="200"${a} />`,
} satisfies PlaygroundSpec;
