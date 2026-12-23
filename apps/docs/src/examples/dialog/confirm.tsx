import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@nexa-ui/react";

export default function Confirm() {
  return (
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
  );
}
