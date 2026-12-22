import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FLOATING_PLACEMENTS, POPOVER_SIZES, type FloatingPlacement, type PopoverSize } from "@axe-ui/core";
import { AxeAvatar } from "../avatar/avatar";
import { AxeButton } from "../button/button";
import { AxeCheckbox } from "../checkbox/checkbox";
import { AXE_DIALOG } from "../dialog/dialog";
import { AxeInput } from "../input/input";
import { AXE_POPOVER } from "./popover";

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
const imports = [AXE_POPOVER, AXE_DIALOG, AxeButton, AxeInput, AxeCheckbox, AxeAvatar];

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
      <button axeButton [axePopoverTrigger]="pop">Filters</button>
      <axe-popover #pop [placement]="placement" [size]="size" [arrow]="arrow" [modal]="modal"
        [matchTriggerWidth]="matchTriggerWidth" [closeOnEscape]="closeOnEscape"
        [closeOnOutsidePress]="closeOnOutsidePress" [showCloseButton]="showCloseButton">
        <h2 axePopoverTitle>Filters</h2>
        <p axePopoverDescription>Narrow down the list of orders.</p>
        <div axePopoverBody style="display: grid; gap: 12px">
          <axe-input label="Customer" size="sm" fullWidth />
          <axe-checkbox>Only open orders</axe-checkbox>
          <button axeButton size="sm" axePopoverClose>Apply</button>
        </div>
      </axe-popover>`,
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
      <a href="#ada" [axePopoverTrigger]="card">&#64;ada</a>
      <axe-popover #card triggerMode="hover" arrow>
        <div style="display: flex; gap: 12px">
          <axe-avatar name="Ada Lovelace" />
          <div>
            <h2 axePopoverTitle>Ada Lovelace</h2>
            <p axePopoverDescription>Wrote the first program, in 1843.</p>
          </div>
        </div>
        <div axePopoverBody><button axeButton size="sm">Follow</button></div>
      </axe-popover>`,
  }),
};

/** The popover sits next to the whole field, not next to the button in it. */
export const CustomAnchor: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div #field style="display: flex; gap: 8px; align-items: end">
        <axe-input label="Colour" value="#4f46e5" />
        <button axeButton variant="secondary" [axePopoverTrigger]="pop">Pick</button>
      </div>
      <axe-popover #pop [anchor]="field" placement="bottom-start" matchTriggerWidth size="auto">
        As wide as the field and the button together.
      </axe-popover>`,
  }),
};

/** Escape and a click outside close only the popover; the dialog stays. */
export const InsideDialog: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button axeButton [axeDialogTrigger]="dlg">Edit order</button>
      <axe-dialog #dlg>
        <h2 axeDialogTitle>Edit order</h2>
        <div axeDialogBody>
          <button axeButton variant="secondary" [axePopoverTrigger]="help">What is this?</button>
          <axe-popover #help placement="right-start" size="sm" arrow>
            Orders can be changed until they are shipped.
            <button axeButton variant="secondary" size="sm" axePopoverClose>Got it</button>
          </axe-popover>
        </div>
        <div axeDialogFooter><button axeButton variant="secondary" axeDialogClose>Close</button></div>
      </axe-dialog>`,
  }),
};

export const TwoWayBinding: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <p>open: {{ open }}</p>
      <button axeButton [axePopoverTrigger]="pop">Toggle</button>
      <axe-popover #pop size="sm" [(open)]="open">The parent owns the open state.</axe-popover>`,
  }),
};
