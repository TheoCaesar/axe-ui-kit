import { PROGRESS_COLORS, PROGRESS_SIZES, PROGRESS_VALUE_POSITIONS } from "@nexa-ui/core";
import { Progress } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Uploading"),
    value: number(40, 0, 100),
    color: oneOf(PROGRESS_COLORS, "primary"),
    size: oneOf(PROGRESS_SIZES, "md"),
    showValue: bool(true),
    valuePosition: oneOf(PROGRESS_VALUE_POSITIONS, "top"),
    striped: bool(),
    animated: bool(),
  },
  always: ["label", "value", "showValue"],
  render: (props) => (
    <div className="demo-field">
      <Progress {...props} />
    </div>
  ),
  react: (a) => `<Progress${a} />`,
  angular: (a) => `<nexa-progress${a} />`,
} satisfies PlaygroundSpec;
