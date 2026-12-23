import { Component, inject } from "@angular/core";
import { NexaButton, NexaToast } from "@nexa-ui/angular";

// The <nexa-toaster /> is in the root of the app.
@Component({
  selector: "demo-toast-undo",
  imports: [NexaButton],
  template: `<button nexaButton (click)="archive()">Archive</button>`,
})
export default class Undo {
  private readonly toast = inject(NexaToast);

  archive() {
    this.toast.show({
      title: "Message archived",
      action: { label: "Undo", onClick: () => this.toast.success("Message is back") },
    });
  }
}
