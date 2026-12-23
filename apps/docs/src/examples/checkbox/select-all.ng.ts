import { Component, computed, signal } from "@angular/core";
import { NexaCheckbox } from "@nexa-ui/angular";
import { getGroupCheckedState, type CheckedState } from "@nexa-ui/core";

@Component({
  selector: "demo-checkbox-select-all",
  imports: [NexaCheckbox],
  template: `
    <div class="demo-stack">
      <nexa-checkbox [checked]="all()" (checkedChange)="setAll($event)">All toppings</nexa-checkbox>
      @for (name of names; track name; let i = $index) {
        <nexa-checkbox [checked]="chosen()[i]" (checkedChange)="setOne(i, $event)">{{ name }}</nexa-checkbox>
      }
    </div>
  `,
})
export default class SelectAll {
  readonly names = ["Cheese", "Mushrooms", "Olives"];
  readonly chosen = signal([true, false, false]);
  readonly all = computed(() => getGroupCheckedState(this.chosen()));

  setAll(checked: CheckedState) {
    this.chosen.set(this.names.map(() => checked === true));
  }
  setOne(index: number, checked: CheckedState) {
    this.chosen.update((list) => list.map((old, i) => (i === index ? checked === true : old)));
  }
}
