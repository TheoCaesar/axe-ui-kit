import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { PhoneInput } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Phone"),
    defaultCountry: oneOf(["NL", "BE", "GB", "US", "IN"], "NL"),
    size: oneOf(INPUT_SIZES, "md"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    required: bool(),
    disabled: bool(),
  },
  always: ["label", "defaultCountry"],
  render: (props) => <PhoneInput key={String(props.defaultCountry)} {...props} />,
  react: (a) => `<PhoneInput${a} value={phone} onValueChange={setPhone} />`,
  angular: (a) => `<nexa-phone-input${a} [(value)]="phone" />`,
} satisfies PlaygroundSpec;
