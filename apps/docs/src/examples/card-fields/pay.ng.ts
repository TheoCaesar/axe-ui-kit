import { Component, signal } from "@angular/core";
import { NexaButton, NexaCardFields } from "@nexa-ui/angular";

@Component({
  selector: "demo-card-fields-pay",
  imports: [NexaButton, NexaCardFields],
  template: `
    <div class="demo-stack">
      <nexa-card-fields [showErrors]="pressed()" (checked)="valid.set($event.valid)" />
      <button nexaButton (click)="pressed.set(true)">
        {{ pressed() && valid() ? "This card is fine" : "Pay €25" }}
      </button>
    </div>
  `,
})
export default class Pay {
  readonly pressed = signal(false);
  readonly valid = signal(false);
}
