import { KBD_SIZES, KBD_VARIANTS } from "@nexa-ui/core";
import { Kbd } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    keys: text("mod+shift+p"),
    size: oneOf(KBD_SIZES, "md"),
    variant: oneOf(KBD_VARIANTS, "raised"),
    bordered: bool(),
  },
  always: ["keys"],
  render: (props) => <Kbd {...props} />,
  react: (a) => `<Kbd${a} />`,
  angular: (a) => `<nexa-kbd${a} />`,
} satisfies PlaygroundSpec;
