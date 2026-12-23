import { SPINNER_COLORS, SPINNER_SIZES, SPINNER_SPEEDS, SPINNER_THICKNESSES } from "@nexa-ui/core";
import { Spinner } from "@nexa-ui/react";
import { oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Loading"),
    size: oneOf(SPINNER_SIZES, "md"),
    color: oneOf(SPINNER_COLORS, "primary"),
    thickness: oneOf(SPINNER_THICKNESSES, "regular"),
    speed: oneOf(SPINNER_SPEEDS, "normal"),
  },
  render: (props) => <Spinner {...props} />,
  react: (a) => `<Spinner${a} />`,
  angular: (a) => `<nexa-spinner${a} />`,
} satisfies PlaygroundSpec;
