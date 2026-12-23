import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@nexa-ui/react";

export default function BottomSheet() {
  return (
    <Drawer>
      <DrawerTrigger variant="secondary">Share</DrawerTrigger>
      <DrawerContent placement="bottom" size="sm">
        <DrawerTitle>Share this page</DrawerTitle>
        <DrawerBody>On a touch screen you can drag it down to close it.</DrawerBody>
        <DrawerFooter>
          <DrawerClose variant="primary">Copy link</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
