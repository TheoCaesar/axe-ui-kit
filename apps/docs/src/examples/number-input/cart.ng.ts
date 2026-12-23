import { Component, computed, signal } from "@angular/core";
import { NexaNumberInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-number-input-cart",
  imports: [NexaNumberInput],
  template: `
    <nexa-number-input
      label="Notebooks"
      buttons="sides"
      min="1"
      max="10"
      [helperText]="total()"
      [(value)]="amount"
    />
  `,
})
export default class NumberInputCartDemo {
  readonly amount = signal<number | null>(2);
  readonly total = computed(() => `Total: €${((this.amount() ?? 0) * 4.5).toFixed(2)}`);
}
