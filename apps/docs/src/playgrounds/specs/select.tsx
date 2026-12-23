import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { Select } from "@nexa-ui/react";
import { fruit } from "../../examples/select/fruit";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Fruit"),
    placeholder: text("Select…"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    multiple: bool(),
    clearable: bool(),
    invalid: bool(),
    loading: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => (
    <div className="demo-field">
      <Select key={String(props.multiple)} options={fruit} fullWidth {...props} />
    </div>
  ),
  react: (a) => `<Select options={fruit}${a} />`,
  angular: (a) => `<nexa-select [options]="fruit"${a} />`,
} satisfies PlaygroundSpec;
