import { FAB_COLORS, FAB_SIZES } from "@nexa-ui/core";
import { FloatingActionButton } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("New note"),
    color: oneOf(FAB_COLORS, "primary"),
    size: oneOf(FAB_SIZES, "md"),
    extended: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <FloatingActionButton position="static" {...props} />,
  react: (a) => `<FloatingActionButton${a} />`,
  angular: (a) => `<nexa-floating-action-button${a} />`,
} satisfies PlaygroundSpec;
