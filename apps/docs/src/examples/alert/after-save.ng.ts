import { Component, signal } from "@angular/core";
import { NexaAlert, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-alert-after-save",
  imports: [NexaAlert, NexaButton],
  template: `
    <div class="demo-stack">
      <button nexaButton style="justify-self: start" [disabled]="saved()" (click)="saved.set(true)">
        Save
      </button>
      @if (saved()) {
        <nexa-alert status="success" closable (openChange)="saved.set($event)">Settings saved.</nexa-alert>
      }
    </div>
  `,
})
export default class AfterSave {
  readonly saved = signal(false);
}
