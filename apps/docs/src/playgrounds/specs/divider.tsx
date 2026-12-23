import {
  DIVIDER_INSETS,
  DIVIDER_LABEL_POSITIONS,
  DIVIDER_SIZES,
  DIVIDER_SPACINGS,
  DIVIDER_VARIANTS,
} from "@nexa-ui/core";
import { Divider } from "@nexa-ui/react";
import { oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    label: text("or", null),
    variant: oneOf(DIVIDER_VARIANTS, "solid"),
    size: oneOf(DIVIDER_SIZES, "sm"),
    labelPosition: oneOf(DIVIDER_LABEL_POSITIONS, "center"),
    spacing: oneOf(DIVIDER_SPACINGS, "none"),
    inset: oneOf(DIVIDER_INSETS, "none"),
  },
  render: ({ label, ...props }) => (
    <div>
      Above
      <Divider {...props}>{label}</Divider>
      Below
    </div>
  ),
  react: (a, { label }) => (label ? `<Divider${a}>${label}</Divider>` : `<Divider${a} />`),
  angular: (a, { label }) => `<nexa-divider${label ? ` label="${label}"` : ""}${a} />`,
} satisfies PlaygroundSpec;
