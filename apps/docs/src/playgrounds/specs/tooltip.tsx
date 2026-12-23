import { FLOATING_PLACEMENTS, TOOLTIP_SIZES, TOOLTIP_VARIANTS } from "@nexa-ui/core";
import { Button, Tooltip } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    content: text("Saves your work", "nexaTooltip"),
    placement: oneOf(FLOATING_PLACEMENTS, "top", "tooltipPlacement"),
    variant: oneOf(TOOLTIP_VARIANTS, "inverse", "tooltipVariant"),
    size: oneOf(TOOLTIP_SIZES, "md", "tooltipSize"),
    openDelay: number(500, 0, 2000, 100),
    arrow: bool(true, "tooltipArrow"),
  },
  always: ["content"],
  render: (props) => (
    <Tooltip {...props}>
      <Button>Save</Button>
    </Tooltip>
  ),
  react: (a) => `<Tooltip${a}>
  <Button>Save</Button>
</Tooltip>`,
  angular: (a) => `<button nexaButton${a.replace("[openDelay]", "[tooltipOpenDelay]")}>Save</button>`,
} satisfies PlaygroundSpec;
