import { Component, signal } from "@angular/core";
import { NexaAmount, NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-amount-hide",
  imports: [NexaAmount, NexaSwitch],
  template: `
    <div class="demo-stack">
      <nexa-amount value="2480.35" currency="EUR" locale="en" size="xl" smallCents [hideAmount]="hidden()" />
      <nexa-switch [(checked)]="hidden">Hide my balance</nexa-switch>
    </div>
  `,
})
export default class Hide {
  readonly hidden = signal(true);
}
