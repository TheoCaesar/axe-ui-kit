import { COLLAPSIBLE_CHEVRON_POSITIONS, COLLAPSIBLE_SIZES, COLLAPSIBLE_VARIANTS } from "@nexa-ui/core";
import { Collapsible } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Shipping"),
    description: text(""),
    variant: oneOf(COLLAPSIBLE_VARIANTS, "plain"),
    size: oneOf(COLLAPSIBLE_SIZES, "md"),
    chevronPosition: oneOf(COLLAPSIBLE_CHEVRON_POSITIONS, "end"),
    inline: bool(),
    bordered: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: ({ description, ...props }) => (
    <Collapsible style={{ width: "20rem" }} description={description || undefined} {...props}>
      We send your order within two working days.
    </Collapsible>
  ),
  react: (a) => `<Collapsible${a}>
  We send your order within two working days.
</Collapsible>`,
  angular: (a) => `<nexa-collapsible${a}>
  We send your order within two working days.
</nexa-collapsible>`,
} satisfies PlaygroundSpec;
