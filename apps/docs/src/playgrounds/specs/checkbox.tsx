import { CHECKBOX_LABEL_POSITIONS, CHECKBOX_SIZES, CHECKBOX_VARIANTS } from "@nexa-ui/core";
import { Checkbox } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Remember me", null),
    helperText: text(""),
    variant: oneOf(CHECKBOX_VARIANTS, "solid"),
    size: oneOf(CHECKBOX_SIZES, "md"),
    labelPosition: oneOf(CHECKBOX_LABEL_POSITIONS, "end"),
    invalid: bool(),
    readOnly: bool(),
    disabled: bool(),
  },
  render: ({ label, ...props }) => (
    <Checkbox defaultChecked {...props}>
      {label}
    </Checkbox>
  ),
  react: (a, { label }) => `<Checkbox defaultChecked${a}>${label}</Checkbox>`,
  angular: (a, { label }) => `<nexa-checkbox checked${a}>${label}</nexa-checkbox>`,
} satisfies PlaygroundSpec;
