import { Component, signal } from "@angular/core";
import { NEXA_SPENDING_BREAKDOWN } from "@nexa-ui/angular";
import { SPENDING } from "../finance-data";

const colors = ["#7c3aed", "#0891b2", "#db2777", "#ca8a04", "#16a34a"];

@Component({
  selector: "demo-spending-breakdown-choose",
  imports: [NEXA_SPENDING_BREAKDOWN],
  template: `
    <nexa-spending-breakdown
      label="Spending in December"
      chart="bar"
      currency="EUR"
      locale="en"
      pressable
      [items]="items"
      [selected]="category()"
      (pressed)="category.set($event.category)"
    />
  `,
})
export default class Choose {
  readonly items = SPENDING.map((one, i) => ({ ...one, color: colors[i] }));
  readonly category = signal("groceries");
}
