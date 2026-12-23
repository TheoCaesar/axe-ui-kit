import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { Input } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Email"),
    placeholder: text("you@example.com"),
    helperText: text("We never share it."),
    errorText: text("Enter a valid email address."),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    invalid: bool(),
    clearable: bool(),
    required: bool(),
    loading: bool(),
    readOnly: bool(),
    disabled: bool(),
  },
  always: ["label", "placeholder", "helperText"],
  render: (props) => <Input {...props} />,
  react: (a) => `<Input${a} />`,
  angular: (a) => `<nexa-input${a} />`,
} satisfies PlaygroundSpec;
