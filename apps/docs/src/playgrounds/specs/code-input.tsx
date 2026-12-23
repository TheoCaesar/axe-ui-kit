import { CODE_INPUT_TYPES, CODE_INPUT_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import { CodeInput } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Code"),
    length: number(6, 4, 8),
    type: oneOf(CODE_INPUT_TYPES, "numeric"),
    groupSize: number(0, 0, 4),
    variant: oneOf(CODE_INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    attached: bool(),
    mask: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <CodeInput {...props} />,
  react: (a) => `<CodeInput${a} />`,
  angular: (a) => `<nexa-code-input${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
