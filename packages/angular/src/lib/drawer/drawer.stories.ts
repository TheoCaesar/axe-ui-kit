import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { DRAWER_PLACEMENTS, DRAWER_SIZES, type DrawerPlacement, type DrawerSize } from "@axe-ui/core";
import { AxeButton } from "../button/button";
import { AxeInput } from "../input/input";
import { AXE_MENU } from "../menu/menu";
import { AXE_DRAWER } from "./drawer";

type Args = {
  placement: DrawerPlacement;
  size: DrawerSize;
  modal: boolean;
  swipeToClose: boolean;
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  showCloseButton: boolean;
};
const imports = [AXE_DRAWER, AXE_MENU, AxeButton, AxeInput];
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
      <button axeButton [axeDrawerTrigger]="drawer">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <axe-drawer #drawer [placement]="placement" [size]="size" [modal]="modal" [swipeToClose]="swipeToClose"
        [closeOnEscape]="closeOnEscape" [closeOnBackdropClick]="closeOnBackdropClick"
        [showCloseButton]="showCloseButton" (closed)="last = $any($event) ?? 'dismissed'">
        <h2 axeDrawerTitle>Edit profile</h2>
        <p axeDrawerDescription>Changes are saved when you click Save.</p>
        <div axeDrawerBody style="display: grid; gap: 12px; align-content: start">
          <axe-input label="Name" value="Ada Lovelace" fullWidth />
          <axe-input label="Username" value="@ada" fullWidth />
        </div>
        <div axeDrawerFooter>
          <button axeButton variant="secondary" axeDrawerClose="cancel">Cancel</button>
          <button axeButton axeDrawerClose="save">Save</button>
        </div>
      </axe-drawer>`,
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
      <button axeButton [axeDrawerTrigger]="terms">Read terms</button>
      <axe-drawer #terms>
        <h2 axeDrawerTitle>Terms of service</h2>
        <div axeDrawerBody>${longText}</div>
        <div axeDrawerFooter><button axeButton axeDrawerClose>Accept</button></div>
      </axe-drawer>`,
  }),
};

/** Escape closes the menu first, then the drawer. */
export const WithMenu: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button axeButton [axeDrawerTrigger]="order">Open order</button>
      <axe-drawer #order>
        <h2 axeDrawerTitle>Order 1042</h2>
        <div axeDrawerBody>
          <button axeButton variant="secondary" [axeMenuTrigger]="actions">Actions</button>
          <axe-menu #actions>
            <button axeMenuItem>Print</button>
            <button axeMenuItem color="danger">Cancel order</button>
          </axe-menu>
        </div>
      </axe-drawer>`,
  }),
};
