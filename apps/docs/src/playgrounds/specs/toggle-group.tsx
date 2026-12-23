import {
  TOGGLE_COLORS,
  TOGGLE_GROUP_ORIENTATIONS,
  TOGGLE_GROUP_SELECTIONS,
  TOGGLE_GROUP_VARIANTS,
  TOGGLE_SIZES,
} from "@nexa-ui/core";
import { ToggleGroup, ToggleGroupItem } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(TOGGLE_GROUP_VARIANTS, "outline"),
    color: oneOf(TOGGLE_COLORS, "neutral"),
    size: oneOf(TOGGLE_SIZES, "md"),
    selection: oneOf(TOGGLE_GROUP_SELECTIONS, "single"),
    orientation: oneOf(TOGGLE_GROUP_ORIENTATIONS, "horizontal"),
    allowEmpty: bool(true),
    fullWidth: bool(),
    disabled: bool(),
  },
  render: (props) => (
    <ToggleGroup aria-label="Period" defaultValue={["week"]} {...props}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  ),
  react: (a) => `<ToggleGroup aria-label="Period" defaultValue={["week"]}${a}>
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
  <ToggleGroupItem value="month">Month</ToggleGroupItem>
</ToggleGroup>`,
  angular: (a) => `<nexa-toggle-group aria-label="Period" [(value)]="period"${a}>
  <button nexaToggleItem value="day">Day</button>
  <button nexaToggleItem value="week">Week</button>
  <button nexaToggleItem value="month">Month</button>
</nexa-toggle-group>`,
} satisfies PlaygroundSpec;
