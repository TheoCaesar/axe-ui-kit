import { FORM_FIELD_ORIENTATIONS, FORM_FIELD_SIZES } from "@nexa-ui/core";
import { FormField } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Country"),
    helperText: text("Where you live now."),
    errorText: text("Choose a country."),
    size: oneOf(FORM_FIELD_SIZES, "md"),
    orientation: oneOf(FORM_FIELD_ORIENTATIONS, "vertical"),
    required: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "helperText"],
  render: (props) => (
    <FormField {...props}>
      <select>
        <option>Netherlands</option>
        <option>Italy</option>
      </select>
    </FormField>
  ),
  react: (a) => `<FormField${a}>
  <select>…</select>
</FormField>`,
  angular: (a) => `<nexa-form-field${a}>
  <select nexaFormFieldControl>…</select>
</nexa-form-field>`,
} satisfies PlaygroundSpec;
