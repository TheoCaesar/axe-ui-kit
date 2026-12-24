import { BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import { CopyButton } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    value: text("pnpm add @nexa-ui/tokens", "copyValue"),
    variant: oneOf(BUTTON_VARIANTS, "secondary"),
    size: oneOf(BUTTON_SIZES, "md"),
    iconOnly: bool(),
    timeout: number(2000, 500, 5000, 500),
  },
  always: ["value"],
  render: (props) => <CopyButton {...props} />,
  react: (a) => `<CopyButton${a} />`,
  angular: (a) => `<button nexaCopyButton${a}></button>`,
} satisfies PlaygroundSpec;
