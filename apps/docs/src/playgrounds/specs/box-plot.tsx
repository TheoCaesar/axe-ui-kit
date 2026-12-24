import { BoxPlot } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const times = [
  { label: "Search", values: [82, 95, 104, 110, 118, 121, 127, 133, 146, 158, 240] },
  { label: "Checkout", values: [150, 168, 181, 196, 204, 215, 226, 239, 262, 290] },
  { label: "Login", values: [61, 72, 78, 84, 88, 91, 95, 102, 109, 118, 171] },
];

export default {
  controls: {
    color: oneOf(["primary", "accent", "success"], "primary"),
    showOutliers: bool(true),
    grid: bool(true),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <BoxPlot label="Response times in ms" data={times} {...props} />,
  react: (a) => `<BoxPlot label="Response times in ms" data={times}${a} />`,
  angular: (a) => `<nexa-box-plot label="Response times in ms" [data]="times"${a} />`,
} satisfies PlaygroundSpec;
