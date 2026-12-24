import { Component, signal } from "@angular/core";
import { NEXA_LOADING_OVERLAY, NexaButton, NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-loading-overlay-saving",
  imports: [NEXA_LOADING_OVERLAY, NexaButton, NexaInput],
  template: `
    <nexa-loading-overlay [loading]="saving()" label="Saving…">
      <div class="demo-field">
        <nexa-input label="City" value="London" fullWidth />
        <button nexaButton (click)="save()">Save</button>
      </div>
    </nexa-loading-overlay>
  `,
})
export default class Saving {
  readonly saving = signal(false);

  save(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 1500);
  }
}
