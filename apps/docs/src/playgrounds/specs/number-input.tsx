import { INPUT_SIZES, INPUT_VARIANTS, NUMBER_INPUT_BUTTONS } from "@nexa-ui/core";
import { NumberInput } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Guests"),
    buttons: oneOf(NUMBER_INPUT_BUTTONS, "stacked"),
    min: number(0, 0, 10),
    max: number(20, 10, 100, 10),
    step: number(1, 1, 5),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    stepOnWheel: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "min", "max"],
  render: (props) => <NumberInput defaultValue={2} {...props} />,
  react: (a) => `<NumberInput${a} />`,
  angular: (a) => `<nexa-number-input${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
