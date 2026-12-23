import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { PasswordInput } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("New password"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    rules: bool(true),
    showStrength: bool(true),
    disabled: bool(),
  },
  always: ["label", "rules", "showStrength"],
  render: (props) => (
    <div className="demo-field">
      <PasswordInput fullWidth autoComplete="new-password" {...props} />
    </div>
  ),
  react: (a) => `<PasswordInput${a} />`,
  angular: (a) => `<nexa-password-input${a} />`,
} satisfies PlaygroundSpec;
