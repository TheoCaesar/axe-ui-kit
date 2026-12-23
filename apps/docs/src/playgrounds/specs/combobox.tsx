import { COMBOBOX_MATCH_MODES, INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { Combobox } from "@nexa-ui/react";
import { countries } from "../../examples/combobox/countries";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Country"),
    placeholder: text("Search…"),
    filter: oneOf(COMBOBOX_MATCH_MODES, "contains"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    multiple: bool(),
    clearable: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "placeholder"],
  render: (props) => (
    <div className="demo-field">
      <Combobox key={String(props.multiple)} options={countries} fullWidth {...props} />
    </div>
  ),
  react: (a) => `<Combobox options={countries}${a} />`,
  angular: (a) => `<nexa-combobox [options]="countries"${a} />`,
} satisfies PlaygroundSpec;
