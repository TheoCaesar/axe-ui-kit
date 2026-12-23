import { SWITCH_COLORS, SWITCH_LABEL_POSITIONS, SWITCH_SIZES } from "@nexa-ui/core";
import { Switch } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Airplane mode", null),
    helperText: text(""),
    color: oneOf(SWITCH_COLORS, "primary"),
    size: oneOf(SWITCH_SIZES, "md"),
    labelPosition: oneOf(SWITCH_LABEL_POSITIONS, "end"),
    showIcons: bool(),
    loading: bool(),
    readOnly: bool(),
    disabled: bool(),
  },
  render: ({ label, ...props }) => (
    <Switch defaultChecked {...props}>
      {label}
    </Switch>
  ),
  react: (a, { label }) => `<Switch defaultChecked${a}>${label}</Switch>`,
  angular: (a, { label }) => `<nexa-switch checked${a}>${label}</nexa-switch>`,
} satisfies PlaygroundSpec;
