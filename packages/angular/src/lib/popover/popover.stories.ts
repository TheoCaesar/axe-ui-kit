import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FLOATING_PLACEMENTS, POPOVER_SIZES, type FloatingPlacement, type PopoverSize } from "@nexa-ui/core";
import { NexaAvatar } from "../avatar/avatar";
import { NexaButton } from "../button/button";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaInput } from "../input/input";
import { NEXA_POPOVER } from "./popover";

type Args = {
  placement: FloatingPlacement;
  size: PopoverSize;
  arrow: boolean;
  modal: boolean;
  matchTriggerWidth: boolean;
  closeOnEscape: boolean;
  closeOnOutsidePress: boolean;
  showCloseButton: boolean;
};
const imports = [NEXA_POPOVER, NEXA_DIALOG, NexaButton, NexaInput, NexaCheckbox, NexaAvatar];

const meta: Meta<Args> = {
  title: "Components/Popover",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaPopoverTrigger]="pop">Filters</button>
      <nexa-popover #pop [placement]="placement" [size]="size" [arrow]="arrow" [modal]="modal"
        [matchTriggerWidth]="matchTriggerWidth" [closeOnEscape]="closeOnEscape"
        [closeOnOutsidePress]="closeOnOutsidePress" [showCloseButton]="showCloseButton">
        <h2 nexaPopoverTitle>Filters</h2>
        <p nexaPopoverDescription>Narrow down the list of orders.</p>
        <div nexaPopoverBody style="display: grid; gap: 12px">
          <nexa-input label="Customer" size="sm" fullWidth />
          <nexa-checkbox>Only open orders</nexa-checkbox>
          <button nexaButton size="sm" nexaPopoverClose>Apply</button>
        </div>
      </nexa-popover>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const WithArrow: Story = { args: { arrow: true } };
export const WithCloseButton: Story = { args: { showCloseButton: true } };
/** Tab stays inside until it is closed. */
export const Modal: Story = { args: { modal: true, showCloseButton: true } };

/** Opens on hover and keyboard focus, like a profile card. Tab moves into it. */
export const HoverCard: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <a href="#ada" [nexaPopoverTrigger]="card">&#64;ada</a>
      <nexa-popover #card triggerMode="hover" arrow>
        <div style="display: flex; gap: 12px">
          <nexa-avatar name="Ada Lovelace" />
          <div>
            <h2 nexaPopoverTitle>Ada Lovelace</h2>
            <p nexaPopoverDescription>Wrote the first program, in 1843.</p>
          </div>
        </div>
        <div nexaPopoverBody><button nexaButton size="sm">Follow</button></div>
      </nexa-popover>`,
  }),
};

/** The popover sits next to the whole field, not next to the button in it. */
export const CustomAnchor: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div #field style="display: flex; gap: 8px; align-items: end">
        <nexa-input label="Colour" value="#4f46e5" />
        <button nexaButton variant="secondary" [nexaPopoverTrigger]="pop">Pick</button>
      </div>
      <nexa-popover #pop [anchor]="field" placement="bottom-start" matchTriggerWidth size="auto">
        As wide as the field and the button together.
      </nexa-popover>`,
  }),
};

/** Escape and a click outside close only the popover; the dialog stays. */
export const InsideDialog: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDialogTrigger]="dlg">Edit order</button>
      <nexa-dialog #dlg>
        <h2 nexaDialogTitle>Edit order</h2>
        <div nexaDialogBody>
          <button nexaButton variant="secondary" [nexaPopoverTrigger]="help">What is this?</button>
          <nexa-popover #help placement="right-start" size="sm" arrow>
            Orders can be changed until they are shipped.
            <button nexaButton variant="secondary" size="sm" nexaPopoverClose>Got it</button>
          </nexa-popover>
        </div>
        <div nexaDialogFooter><button nexaButton variant="secondary" nexaDialogClose>Close</button></div>
      </nexa-dialog>`,
  }),
};

export const TwoWayBinding: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <p>open: {{ open }}</p>
      <button nexaButton [nexaPopoverTrigger]="pop">Toggle</button>
      <nexa-popover #pop size="sm" [(open)]="open">The parent owns the open state.</nexa-popover>`,
  }),
};
