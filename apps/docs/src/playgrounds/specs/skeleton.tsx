import { SKELETON_ANIMATIONS, SKELETON_VARIANTS } from "@nexa-ui/core";
import { Skeleton } from "@nexa-ui/react";
import { number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(SKELETON_VARIANTS, "rounded"),
    animation: oneOf(SKELETON_ANIMATIONS, "pulse"),
    width: number(240, 40, 320, 10),
    height: number(120, 10, 200, 10),
  },
  always: ["variant", "width", "height"],
  render: (props) => <Skeleton {...props} />,
  react: (a) => `<Skeleton${a} />`,
  angular: (a) => `<nexa-skeleton${a} />`,
} satisfies PlaygroundSpec;
