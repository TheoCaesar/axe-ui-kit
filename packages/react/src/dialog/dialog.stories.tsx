import type { Meta, StoryObj } from "@storybook/react-vite";
import { DIALOG_PLACEMENTS, DIALOG_SCROLL_BEHAVIORS, DIALOG_SIZES } from "@nexa-ui/core";
import { useState } from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Input } from "../input/input";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
} from "./dialog";

const meta = {
  title: "Components/Dialog",
  component: DialogContent,
  args: {
    size: "md",
    placement: "center",
    scrollBehavior: "inside",
    modal: true,
    closeOnEscape: true,
    closeOnBackdropClick: true,
    showCloseButton: true,
  },
  argTypes: {
    size: { control: "select", options: DIALOG_SIZES },
    placement: { control: "inline-radio", options: DIALOG_PLACEMENTS },
    scrollBehavior: { control: "inline-radio", options: DIALOG_SCROLL_BEHAVIORS },
  },
  render: (args) => (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent {...args}>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Make changes to your profile. Click save when you are done.</DialogDescription>
        <DialogBody style={{ display: "grid", gap: 12 }}>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
          <Input label="Username" defaultValue="@ada" fullWidth />
          <Checkbox>Make my profile public</Checkbox>
        </DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogClose variant="primary">Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<DialogContentProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };
export const FullScreen: Story = { args: { size: "full" } };
export const TopPlacement: Story = { args: { placement: "top" } };
export const NonModal: Story = { args: { modal: false } };

const paragraphs = Array.from({ length: 30 }, (_, i) => (
  <p key={i}>
    Paragraph {i + 1}. Long content shows the difference between scrolling inside the dialog body and
    scrolling the whole overlay.
  </p>
));

export const ScrollInside: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger>Read terms</DialogTrigger>
      <DialogContent {...args} scrollBehavior="inside">
        <DialogTitle>Terms of service</DialogTitle>
        <DialogBody>{paragraphs}</DialogBody>
        <DialogFooter>
          <DialogClose variant="primary">Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const ScrollOutside: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger>Read terms</DialogTrigger>
      <DialogContent {...args} scrollBehavior="outside">
        <DialogTitle>Terms of service</DialogTitle>
        <DialogBody>{paragraphs}</DialogBody>
        <DialogFooter>
          <DialogClose variant="primary">Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/** role="alertdialog": no ×, no Escape, no backdrop close. The user must choose. */
export const AlertDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger variant="danger">Delete account</DialogTrigger>
      <DialogContent
        role="alertdialog"
        size="sm"
        closeOnEscape={false}
        closeOnBackdropClick={false}
        showCloseButton={false}
      >
        <DialogTitle>Delete account?</DialogTitle>
        <DialogDescription>This permanently deletes your account and all of its data.</DialogDescription>
        <DialogFooter>
          <DialogClose data-autofocus>Cancel</DialogClose>
          <DialogClose variant="danger">Delete</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * A confirmation inside a dialog. "Keep editing" (and Escape) closes only the
 * confirmation; "Discard" uses `closeAll` to close the editor behind it too.
 */
export const Nested: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogBody>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
        </DialogBody>
        <DialogFooter>
          <Dialog>
            <DialogTrigger variant="secondary">Cancel…</DialogTrigger>
            <DialogContent size="sm" role="alertdialog" showCloseButton={false}>
              <DialogTitle>Discard changes?</DialogTitle>
              <DialogDescription>Your edits to the profile will be lost.</DialogDescription>
              <DialogFooter>
                <DialogClose data-autofocus>Keep editing</DialogClose>
                <DialogClose variant="danger" closeAll>
                  Discard
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <DialogClose variant="primary">Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open (controlled)</Button>
      <p>open: {String(open)}</p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Controlled</DialogTitle>
          <DialogDescription>The parent owns the open state.</DialogDescription>
          <DialogFooter>
            <DialogClose>Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export const Controlled: Story = { render: () => <ControlledDemo /> };
