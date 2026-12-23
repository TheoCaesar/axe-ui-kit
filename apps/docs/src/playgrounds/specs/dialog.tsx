import { DIALOG_PLACEMENTS, DIALOG_SIZES } from "@nexa-ui/core";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Input,
} from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    size: oneOf(DIALOG_SIZES, "md"),
    placement: oneOf(DIALOG_PLACEMENTS, "center"),
    modal: bool(true),
    closeOnEscape: bool(true),
    closeOnBackdropClick: bool(true),
    showCloseButton: bool(true),
  },
  render: (props) => (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent {...props}>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Your team sees this name.</DialogDescription>
        <DialogBody>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
        </DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogClose variant="primary">Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  react: (a) => `<Dialog>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent${a}>
    <DialogTitle>Edit profile</DialogTitle>
    <DialogDescription>Your team sees this name.</DialogDescription>
    <DialogBody>…</DialogBody>
    <DialogFooter>
      <DialogClose>Cancel</DialogClose>
      <DialogClose variant="primary">Save</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
  angular: (a) => `<button nexaButton [nexaDialogTrigger]="dialog">Edit profile</button>

<nexa-dialog #dialog${a}>
  <h2 nexaDialogTitle>Edit profile</h2>
  <p nexaDialogDescription>Your team sees this name.</p>
  <div nexaDialogBody>…</div>
  <div nexaDialogFooter>
    <button nexaButton variant="secondary" nexaDialogClose>Cancel</button>
    <button nexaButton nexaDialogClose="save">Save</button>
  </div>
</nexa-dialog>`,
} satisfies PlaygroundSpec;
