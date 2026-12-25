import { FLAG_COUNTRIES, FLAG_SHAPES, FLAG_SIZES } from "@nexa-ui/core";
import { Flag } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    country: oneOf(FLAG_COUNTRIES, "NL"),
    size: oneOf(FLAG_SIZES, "lg"),
    shape: oneOf(FLAG_SHAPES, "rectangle"),
    bordered: bool(),
  },
  always: ["country", "size"],
  render: (props) => <Flag {...props} />,
  react: (a) => `<Flag${a} />`,
  angular: (a) => `<nexa-flag${a} />`,
} satisfies PlaygroundSpec;
