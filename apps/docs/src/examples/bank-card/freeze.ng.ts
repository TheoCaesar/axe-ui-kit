import { Component, signal } from "@angular/core";
import { NEXA_BANK_CARD, NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-bank-card-freeze",
  imports: [NEXA_BANK_CARD, NexaSwitch],
  template: `
    <div class="demo-stack">
      <nexa-bank-card
        design="aurora"
        bank="Nexa Bank"
        number="4242"
        network="visa"
        expiry="0528"
        [frozen]="frozen()"
      />
      <nexa-switch [(checked)]="frozen">Freeze this card</nexa-switch>
    </div>
  `,
})
export default class Freeze {
  readonly frozen = signal(true);
}
