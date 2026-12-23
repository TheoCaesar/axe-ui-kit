import { Component, signal } from "@angular/core";
import { NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-button-loading",
  imports: [NexaButton],
  template: `
    <button nexaButton [loading]="saving()" (click)="save()">
      {{ saving() ? "Saving" : "Save" }}
    </button>
  `,
})
export default class Loading {
  readonly saving = signal(false);

  save() {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 1500);
  }
}
