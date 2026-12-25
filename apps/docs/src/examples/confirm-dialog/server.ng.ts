import { Component, signal } from "@angular/core";
import { NEXA_CONFIRM_DIALOG, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-confirm-dialog-server",
  imports: [...NEXA_CONFIRM_DIALOG, NexaButton],
  template: `
    <button nexaButton color="danger" [disabled]="gone()" [nexaConfirmDialogTrigger]="dialog">
      Delete project
    </button>
    <nexa-confirm-dialog
      #dialog
      confirmTitle="Delete Acme?"
      [consequences]="['12 pages are deleted', 'Your 3 teammates lose their work']"
      phrase="acme"
      [labels]="{ confirm: 'Delete' }"
      [action]="remove"
      (confirmed)="gone.set(true)"
    />
    <p role="status">{{ gone() ? "The project is gone." : "" }}</p>
  `,
})
export default class ConfirmDialogServerDemo {
  readonly gone = signal(false);
  private tries = 0;
  readonly remove = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return ++this.tries === 1 ? "Somebody is still working in it." : true;
  };
}
