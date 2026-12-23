import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { DRAWER_PLACEMENTS, DRAWER_SIZES, type DrawerPlacement, type DrawerSize } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaInput } from "../input/input";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_DRAWER } from "./drawer";

type Args = {
  placement: DrawerPlacement;
  size: DrawerSize;
  modal: boolean;
  swipeToClose: boolean;
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  showCloseButton: boolean;
};
const imports = [NEXA_DRAWER, NEXA_MENU, NexaButton, NexaInput];
const longText = Array.from(
  { length: 40 },
  (_, i) => `<p>Paragraph ${i + 1}. Only this part scrolls; the title and the buttons stay.</p>`,
).join("");

const meta: Meta<Args> = {
  title: "Components/Drawer",
  args: {
    placement: "end",
    size: "md",
    modal: true,
    swipeToClose: true,
    closeOnEscape: true,
    closeOnBackdropClick: true,
    showCloseButton: true,
  },
  argTypes: {
    placement: { control: "select", options: DRAWER_PLACEMENTS },
    size: { control: "select", options: DRAWER_SIZES },
  },
  render: (args) => ({
    props: { ...args, last: "" },
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDrawerTrigger]="drawer">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <nexa-drawer #drawer [placement]="placement" [size]="size" [modal]="modal" [swipeToClose]="swipeToClose"
        [closeOnEscape]="closeOnEscape" [closeOnBackdropClick]="closeOnBackdropClick"
        [showCloseButton]="showCloseButton" (closed)="last = $any($event) ?? 'dismissed'">
        <h2 nexaDrawerTitle>Edit profile</h2>
        <p nexaDrawerDescription>Changes are saved when you click Save.</p>
        <div nexaDrawerBody style="display: grid; gap: 12px; align-content: start">
          <nexa-input label="Name" value="Ada Lovelace" fullWidth />
          <nexa-input label="Username" value="@ada" fullWidth />
        </div>
        <div nexaDrawerFooter>
          <button nexaButton variant="secondary" nexaDrawerClose="cancel">Cancel</button>
          <button nexaButton nexaDrawerClose="save">Save</button>
        </div>
      </nexa-drawer>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const FromStart: Story = { args: { placement: "start", size: "sm" } };
export const FromTop: Story = { args: { placement: "top" } };
/** A bottom sheet: drag the handle down to close it. */
export const BottomSheet: Story = { args: { placement: "bottom" } };
export const Large: Story = { args: { size: "xl" } };
export const FullScreen: Story = { args: { size: "full" } };
/** No backdrop; the page behind stays usable. */
export const NonModal: Story = { args: { modal: false, size: "sm" } };

export const LongContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDrawerTrigger]="terms">Read terms</button>
      <nexa-drawer #terms>
        <h2 nexaDrawerTitle>Terms of service</h2>
        <div nexaDrawerBody>${longText}</div>
        <div nexaDrawerFooter><button nexaButton nexaDrawerClose>Accept</button></div>
      </nexa-drawer>`,
  }),
};

/** Escape closes the menu first, then the drawer. */
export const WithMenu: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDrawerTrigger]="order">Open order</button>
      <nexa-drawer #order>
        <h2 nexaDrawerTitle>Order 1042</h2>
        <div nexaDrawerBody>
          <button nexaButton variant="secondary" [nexaMenuTrigger]="actions">Actions</button>
          <nexa-menu #actions>
            <button nexaMenuItem>Print</button>
            <button nexaMenuItem color="danger">Cancel order</button>
          </nexa-menu>
        </div>
      </nexa-drawer>`,
  }),
};
