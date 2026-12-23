import { FLOATING_PLACEMENTS, POPOVER_SIZES } from "@nexa-ui/core";
import {
  Checkbox,
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    placement: oneOf(FLOATING_PLACEMENTS, "bottom"),
    size: oneOf(POPOVER_SIZES, "md"),
    arrow: bool(),
    modal: bool(),
    showCloseButton: bool(),
    closeOnEscape: bool(true),
    closeOnOutsidePress: bool(true),
  },
  render: (props) => (
    <Popover>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent {...props}>
        <PopoverTitle>Filters</PopoverTitle>
        <PopoverDescription>Narrow down the list of orders.</PopoverDescription>
        <PopoverBody className="demo-stack">
          <Checkbox>Only open orders</Checkbox>
          <PopoverClose variant="primary">Apply</PopoverClose>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  ),
  react: (a) => `<Popover>
  <PopoverTrigger>Filters</PopoverTrigger>
  <PopoverContent${a}>
    <PopoverTitle>Filters</PopoverTitle>
    <PopoverDescription>Narrow down the list of orders.</PopoverDescription>
    <PopoverBody>
      <Checkbox>Only open orders</Checkbox>
      <PopoverClose variant="primary">Apply</PopoverClose>
    </PopoverBody>
  </PopoverContent>
</Popover>`,
  angular: (a) => `<button nexaButton [nexaPopoverTrigger]="filters">Filters</button>

<nexa-popover #filters${a}>
  <h2 nexaPopoverTitle>Filters</h2>
  <p nexaPopoverDescription>Narrow down the list of orders.</p>
  <div nexaPopoverBody>
    <nexa-checkbox>Only open orders</nexa-checkbox>
    <button nexaButton size="sm" nexaPopoverClose>Apply</button>
  </div>
</nexa-popover>`,
} satisfies PlaygroundSpec;
