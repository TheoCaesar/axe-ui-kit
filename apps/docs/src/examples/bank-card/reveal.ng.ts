import { Component } from "@angular/core";
import { NEXA_BANK_CARD } from "@nexa-ui/angular";
import { TEST_CARD } from "../finance-data";

@Component({
  selector: "demo-bank-card-reveal",
  imports: [NEXA_BANK_CARD],
  template: `
    <nexa-bank-card revealable design="gradient" bank="Nexa Bank" expiry="0528" [number]="number" />
  `,
})
export default class Reveal {
  readonly number = TEST_CARD;
}
