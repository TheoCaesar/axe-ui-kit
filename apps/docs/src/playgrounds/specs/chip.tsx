import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES, CHIP_VARIANTS } from "@nexa-ui/core";
import { Chip } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Design", null),
    variant: oneOf(CHIP_VARIANTS, "subtle"),
    color: oneOf(CHIP_COLORS, "neutral"),
    size: oneOf(CHIP_SIZES, "md"),
    shape: oneOf(CHIP_SHAPES, "pill"),
    selectable: bool(true),
    removable: bool(false, null),
    disabled: bool(),
    bordered: bool(),
  },
  always: ["selectable"],
  render: ({ label, removable, ...props }) => (
    <Chip {...props} onRemove={removable ? () => {} : undefined}>
      {label}
    </Chip>
  ),
  react: (a, { label, removable }) => `<Chip${a}${removable ? " onRemove={remove}" : ""}>${label}</Chip>`,
  angular: (a, { label, removable }) =>
    `<nexa-chip${a}${removable ? ' removable (removed)="remove()"' : ""}>${label}</nexa-chip>`,
} satisfies PlaygroundSpec;
