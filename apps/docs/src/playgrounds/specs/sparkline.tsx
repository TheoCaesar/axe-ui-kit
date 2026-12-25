import { SPARKLINE_VARIANTS } from "@nexa-ui/core";
import { Sparkline } from "@nexa-ui/react";
import { bool, color, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(SPARKLINE_VARIANTS, "line"),
    color: color(),
    goodWhen: oneOf(["up", "down"], "up"),
    dot: bool(),
  },
  render: (props) => (
    <Sparkline
      data={[12, 14, 11, 16, 15, 19, 17, 22]}
      label="Balance this week"
      style={{ width: 160, height: 48 }}
      {...props}
    />
  ),
  react: (a) => `<Sparkline data={[12, 14, 11, 16, 15, 19, 17, 22]} label="Balance this week"${a} />`,
  angular: (a) =>
    `<nexa-sparkline [data]="[12, 14, 11, 16, 15, 19, 17, 22]" label="Balance this week"${a} />`,
} satisfies PlaygroundSpec;
