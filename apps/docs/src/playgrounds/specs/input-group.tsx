import { INPUT_GROUP_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import { Input, InputGroup, InputGroupText } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Website"),
    helperText: text("Without spaces"),
    size: oneOf(INPUT_SIZES, "md"),
    variant: oneOf(INPUT_GROUP_VARIANTS, "outline"),
    required: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => (
    <InputGroup {...props}>
      <InputGroupText>https://</InputGroupText>
      <Input placeholder="acme" />
      <InputGroupText>.com</InputGroupText>
    </InputGroup>
  ),
  react: (a) => `<InputGroup${a}>
  <InputGroupText>https://</InputGroupText>
  <Input placeholder="acme" />
  <InputGroupText>.com</InputGroupText>
</InputGroup>`,
  angular: (a) => `<nexa-input-group${a}>
  <span nexaInputGroupText>https://</span>
  <nexa-input placeholder="acme" />
  <span nexaInputGroupText>.com</span>
</nexa-input-group>`,
} satisfies PlaygroundSpec;
