import { INPUT_SIZES, RATING_COLORS } from "@nexa-ui/core";
import { Rating } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Your rating"),
    max: number(5, 3, 10),
    size: oneOf(INPUT_SIZES, "md"),
    color: oneOf(RATING_COLORS, "warning"),
    allowHalf: bool(),
    clearable: bool(),
    showLabel: bool(),
    readOnly: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <Rating defaultValue={3} {...props} />,
  react: (a) => `<Rating${a} />`,
  angular: (a) => `<nexa-rating${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
