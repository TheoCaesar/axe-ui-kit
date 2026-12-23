import { COLOR_FORMATS, INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { ColorPicker } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Brand colour"),
    format: oneOf(COLOR_FORMATS, "hex"),
    alpha: bool(),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    clearable: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <ColorPicker defaultValue="#4f46e5" {...props} />,
  react: (a) => `<ColorPicker${a} />`,
  angular: (a) => `<nexa-color-picker${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
