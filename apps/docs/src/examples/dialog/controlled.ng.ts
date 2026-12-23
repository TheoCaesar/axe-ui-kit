import { Component, signal } from "@angular/core";
import { NEXA_DIALOG, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-dialog-controlled",
  imports: [NEXA_DIALOG, NexaButton],
  template: `
    <button nexaButton (click)="open.set(true)">Open from code</button>
    <nexa-dialog [(open)]="open">
      <h2 nexaDialogTitle>Opened from code</h2>
      <div nexaDialogBody>Use this to open a dialog after something else, such as a finished upload.</div>
      <div nexaDialogFooter>
        <button nexaButton variant="secondary" nexaDialogClose>Close</button>
      </div>
    </nexa-dialog>
  `,
})
export default class Controlled {
  readonly open = signal(false);
}
