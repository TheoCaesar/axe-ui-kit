import { FLOATING_PLACEMENTS, POPOVER_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "../dialog/dialog";
import { Input } from "../input/input";
import {
  Popover,
  PopoverAnchor,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "./popover";

const meta = {
  title: "Components/Popover",
  component: PopoverContent,
  args: {
    placement: "bottom",
    size: "md",
    arrow: false,
    modal: false,
    matchTriggerWidth: false,
    closeOnEscape: true,
    closeOnOutsidePress: true,
    showCloseButton: false,
  },
  argTypes: {
    placement: { control: "select", options: FLOATING_PLACEMENTS },
    size: { control: "inline-radio", options: POPOVER_SIZES },
  },
  render: (args) => (
    <Popover>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverTitle>Filters</PopoverTitle>
        <PopoverDescription>Narrow down the list of orders.</PopoverDescription>
        <PopoverBody style={{ display: "grid", gap: 12 }}>
          <Input label="Customer" size="sm" fullWidth />
          <Checkbox>Only open orders</Checkbox>
          <PopoverClose variant="primary">Apply</PopoverClose>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<PopoverContentProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithArrow: Story = { args: { arrow: true } };
export const WithCloseButton: Story = { args: { showCloseButton: true } };
/** Tab stays inside until it is closed. */
export const Modal: Story = { args: { modal: true, showCloseButton: true } };

/** Opens on hover and keyboard focus, like a profile card. Tab moves into it. */
export const HoverCard: Story = {
  render: () => (
    <Popover triggerMode="hover">
      <PopoverTrigger asChild>
        <a href="#ada">@ada</a>
      </PopoverTrigger>
      <PopoverContent arrow>
        <div style={{ display: "flex", gap: 12 }}>
          <Avatar name="Ada Lovelace" />
          <div>
            <PopoverTitle>Ada Lovelace</PopoverTitle>
            <PopoverDescription>Wrote the first program, in 1843.</PopoverDescription>
          </div>
        </div>
        <PopoverBody>
          <Button size="sm">Follow</Button>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  ),
};

/** The popover sits next to the whole field, not next to the button in it. */
export const CustomAnchor: Story = {
  render: () => (
    <Popover>
      <PopoverAnchor style={{ display: "flex", gap: 8, alignItems: "end" }}>
        <Input label="Colour" defaultValue="#4f46e5" />
        <PopoverTrigger variant="secondary">Pick</PopoverTrigger>
      </PopoverAnchor>
      <PopoverContent placement="bottom-start" matchTriggerWidth size="auto">
        As wide as the field and the button together.
      </PopoverContent>
    </Popover>
  ),
};

/** Escape and a click outside close only the popover; the dialog stays. */
export const InsideDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger>Edit order</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit order</DialogTitle>
        <DialogBody>
          <Popover>
            <PopoverTrigger variant="secondary">What is this?</PopoverTrigger>
            <PopoverContent placement="right-start" size="sm" arrow>
              Orders can be changed until they are shipped. <PopoverClose>Got it</PopoverClose>
            </PopoverContent>
          </Popover>
        </DialogBody>
        <DialogFooter>
          <DialogClose>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p>open: {String(open)}</p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger>Toggle</PopoverTrigger>
        <PopoverContent size="sm">The parent owns the open state.</PopoverContent>
      </Popover>
    </>
  );
}
export const Controlled: Story = { render: () => <ControlledDemo /> };
