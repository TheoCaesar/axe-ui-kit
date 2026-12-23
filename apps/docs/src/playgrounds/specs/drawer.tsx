import { DRAWER_PLACEMENTS, DRAWER_SIZES } from "@nexa-ui/core";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  Input,
} from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    placement: oneOf(DRAWER_PLACEMENTS, "end"),
    size: oneOf(DRAWER_SIZES, "md"),
    modal: bool(true),
    swipeToClose: bool(true),
    closeOnEscape: bool(true),
    closeOnBackdropClick: bool(true),
    showCloseButton: bool(true),
  },
  render: (props) => (
    <Drawer>
      <DrawerTrigger>Edit profile</DrawerTrigger>
      <DrawerContent {...props}>
        <DrawerTitle>Edit profile</DrawerTitle>
        <DrawerDescription>Changes are saved when you click Save.</DrawerDescription>
        <DrawerBody>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
          <DrawerClose variant="primary">Save</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  react: (a) => `<Drawer>
  <DrawerTrigger>Edit profile</DrawerTrigger>
  <DrawerContent${a}>
    <DrawerTitle>Edit profile</DrawerTitle>
    <DrawerDescription>Changes are saved when you click Save.</DrawerDescription>
    <DrawerBody>…</DrawerBody>
    <DrawerFooter>
      <DrawerClose>Cancel</DrawerClose>
      <DrawerClose variant="primary">Save</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
  angular: (a) => `<button nexaButton [nexaDrawerTrigger]="drawer">Edit profile</button>

<nexa-drawer #drawer${a}>
  <h2 nexaDrawerTitle>Edit profile</h2>
  <p nexaDrawerDescription>Changes are saved when you click Save.</p>
  <div nexaDrawerBody>…</div>
  <div nexaDrawerFooter>
    <button nexaButton variant="secondary" nexaDrawerClose>Cancel</button>
    <button nexaButton nexaDrawerClose="save">Save</button>
  </div>
</nexa-drawer>`,
} satisfies PlaygroundSpec;
