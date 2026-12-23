import { Component, inject } from "@angular/core";
import { NexaButton, NexaToast, NexaToaster } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-toast",
  imports: [NexaButton, NexaToaster],
  template: `
    <div class="demo-row">
      <button nexaButton color="success" (click)="toast.success('Profile saved')">Success</button>
      <button nexaButton color="info" (click)="toast.info('A new version is available')">Info</button>
      <button
        nexaButton
        color="danger"
        (click)="toast.error('Upload failed', { description: 'The file is larger than 10 MB.' })"
      >
        Error
      </button>
    </div>
    <nexa-toaster
      [placement]="args().placement"
      [variant]="args().variant"
      [duration]="args().duration"
      [max]="args().max"
      [closable]="args().closable"
      [showProgress]="args().showProgress"
    />
  `,
})
export default class PlayToast extends Play {
  readonly toast = inject(NexaToast);
}
