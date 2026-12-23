import { Component } from "@angular/core";
import { NEXA_DIALOG, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-dialog-confirm",
  imports: [NEXA_DIALOG, NexaButton],
  template: `
    <button nexaButton variant="danger" [nexaDialogTrigger]="dialog">Delete account</button>
    <nexa-dialog
      #dialog
      dialogRole="alertdialog"
      size="sm"
      [closeOnEscape]="false"
      [closeOnBackdropClick]="false"
      [showCloseButton]="false"
    >
      <h2 nexaDialogTitle>Delete account?</h2>
      <p nexaDialogDescription>This permanently deletes your account and all of its data.</p>
      <div nexaDialogFooter>
        <button nexaButton variant="secondary" nexaDialogClose data-autofocus>Cancel</button>
        <button nexaButton variant="danger" nexaDialogClose="delete">Delete</button>
      </div>
    </nexa-dialog>
  `,
})
export default class Confirm {}
