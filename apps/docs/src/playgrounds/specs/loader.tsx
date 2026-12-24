import { LOADER_COLORS, LOADER_SIZES, LOADER_VARIANTS } from "@nexa-ui/core";
import { Loader } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(LOADER_VARIANTS, "dots"),
    size: oneOf(LOADER_SIZES, "md"),
    color: oneOf(LOADER_COLORS, "primary"),
    label: text("Loading"),
    showLabel: bool(),
  },
  render: (props) => <Loader {...props} />,
  react: (a) => `<Loader${a} />`,
  angular: (a) => `<nexa-loader${a} />`,
} satisfies PlaygroundSpec;
