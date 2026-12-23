import { Component, signal } from "@angular/core";
import { NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-switch-saving",
  imports: [NexaSwitch],
  template: `
    <nexa-switch
      [checked]="on()"
      (checkedChange)="change($event)"
      [loading]="saving()"
      helperText="Saved right away."
    >
      Email me about new comments
    </nexa-switch>
  `,
})
export default class Saving {
  readonly on = signal(false);
  readonly saving = signal(false);

  change(next: boolean) {
    this.on.set(next);
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 1200);
  }
}
