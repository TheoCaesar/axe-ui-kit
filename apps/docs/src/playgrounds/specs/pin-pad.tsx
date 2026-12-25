import { PinPad } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    length: number(4, 4, 8),
    shuffle: bool(),
    size: oneOf(["sm", "md", "lg"], "md"),
    error: text(""),
    disabled: bool(),
    loading: bool(),
  },
  render: (props) => <PinPad {...props} />,
  react: (a) => `<PinPad${a} />`,
  angular: (a) => `<nexa-pin-pad${a} />`,
} satisfies PlaygroundSpec;
