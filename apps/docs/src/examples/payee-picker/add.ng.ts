import { Component, signal } from "@angular/core";
import { NexaPayeePicker } from "@nexa-ui/angular";
import type { Payee } from "@nexa-ui/core";
import { PAYEES } from "../finance-data";

const maya: Payee = { id: "maya", name: "Maya Okafor", number: "FR1420041010050500013M02606" };

@Component({
  selector: "demo-payee-picker-add",
  imports: [NexaPayeePicker],
  template: ` <nexa-payee-picker [payees]="payees()" [(value)]="to" addable (add)="add()" /> `,
})
export default class Add {
  readonly payees = signal(PAYEES);
  readonly to = signal<string | null>(null);

  add(): void {
    this.payees.update((all) => (all.includes(maya) ? all : [...all, maya]));
    this.to.set(maya.id);
  }
}
