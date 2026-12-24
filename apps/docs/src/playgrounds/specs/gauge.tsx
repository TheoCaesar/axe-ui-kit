import { GAUGE_SHAPES, GAUGE_VARIANTS } from "@nexa-ui/core";
import { Gauge } from "@nexa-ui/react";
import { bool, color, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    colorMenu: bool(),
    color: color(),
    value: number(72, 0, 100),
    shape: oneOf(GAUGE_SHAPES, "arc"),
    variant: oneOf(GAUGE_VARIANTS, "bar"),
    caption: text("Page speed"),
    showLimits: bool(true),
    showLabel: bool(),
    bordered: bool(),
  },
  always: ["value", "caption"],
  wide: true,
  render: (props) => <Gauge label="Page speed" height={220} {...props} />,
  react: (a) => `<Gauge label="Page speed" height={220}${a} />`,
  angular: (a) => `<nexa-gauge label="Page speed" [height]="220"${a} />`,
} satisfies PlaygroundSpec;
