import { Component, signal } from "@angular/core";
import { NexaRateTicker } from "@nexa-ui/angular";
import { TICKER } from "../finance-data";

@Component({
  selector: "demo-rate-ticker-press",
  imports: [NexaRateTicker],
  template: `
    <nexa-rate-ticker
      layout="grid"
      locale="en"
      pressable
      [items]="items"
      (pressed)="chosen.set($event.label)"
    />
    <p>{{ chosen() ? "You chose " + chosen() + "." : "Press a rate." }}</p>
  `,
})
export default class Press {
  readonly items = TICKER;
  readonly chosen = signal("");
}
