import { RADIO_LABEL_POSITIONS, RADIO_ORIENTATIONS, RADIO_SIZES, RADIO_VARIANTS } from "@nexa-ui/core";
import { Radio, RadioGroup } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Shipping"),
    variant: oneOf(RADIO_VARIANTS, "solid"),
    size: oneOf(RADIO_SIZES, "md"),
    orientation: oneOf(RADIO_ORIENTATIONS, "vertical"),
    labelPosition: oneOf(RADIO_LABEL_POSITIONS, "end"),
    invalid: bool(),
    readOnly: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => (
    <RadioGroup defaultValue="standard" {...props}>
      <Radio value="standard">Standard</Radio>
      <Radio value="express">Express</Radio>
      <Radio value="pickup">Pick up in store</Radio>
    </RadioGroup>
  ),
  react: (a) => `<RadioGroup defaultValue="standard"${a}>
  <Radio value="standard">Standard</Radio>
  <Radio value="express">Express</Radio>
  <Radio value="pickup">Pick up in store</Radio>
</RadioGroup>`,
  angular: (a) => `<nexa-radio-group value="standard"${a}>
  <nexa-radio value="standard">Standard</nexa-radio>
  <nexa-radio value="express">Express</nexa-radio>
  <nexa-radio value="pickup">Pick up in store</nexa-radio>
</nexa-radio-group>`,
} satisfies PlaygroundSpec;
