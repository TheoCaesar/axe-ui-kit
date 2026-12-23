import { DRAWER_PLACEMENTS, DRAWER_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../input/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
} from "./drawer";

const meta = {
  title: "Components/Drawer",
  component: DrawerContent,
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
    showHandle: { control: "boolean" },
  },
  render: (args) => (
    <Drawer>
      <DrawerTrigger>Edit profile</DrawerTrigger>
      <DrawerContent {...args}>
        <DrawerTitle>Edit profile</DrawerTitle>
        <DrawerDescription>Changes are saved when you click Save.</DrawerDescription>
        <DrawerBody style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
          <Input label="Username" defaultValue="@ada" fullWidth />
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
          <DrawerClose variant="primary">Save</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<DrawerContentProps>;

export default meta;
type Story = StoryObj<typeof meta>;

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
  render: (args) => (
    <Drawer>
      <DrawerTrigger>Read terms</DrawerTrigger>
      <DrawerContent {...args}>
        <DrawerTitle>Terms of service</DrawerTitle>
        <DrawerBody>
          {Array.from({ length: 40 }, (_, i) => (
            <p key={i}>Paragraph {i + 1}. Only this part scrolls; the title and the buttons stay.</p>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose variant="primary">Accept</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

/** Escape closes the menu first, then the drawer. */
export const WithMenu: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger>Open order</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Order 1042</DrawerTitle>
        <DrawerBody>
          <Menu>
            <MenuTrigger variant="secondary">Actions</MenuTrigger>
            <MenuContent>
              <MenuItem>Print</MenuItem>
              <MenuItem color="danger">Cancel order</MenuItem>
            </MenuContent>
          </Menu>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  ),
};
