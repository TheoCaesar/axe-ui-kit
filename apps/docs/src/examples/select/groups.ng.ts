import { Component, signal } from "@angular/core";
import { NexaSelect } from "@nexa-ui/angular";

@Component({
  selector: "demo-select-groups",
  imports: [NexaSelect],
  template: `
    <div class="demo-field">
      <nexa-select label="Food" [options]="food" [(value)]="chosen" fullWidth />
    </div>
  `,
})
export default class Groups {
  readonly chosen = signal<string | string[] | null>("pear");
  readonly food = [
    { value: "apple", label: "Apple", group: "Fruit", description: "Sweet or sour" },
    { value: "pear", label: "Pear", group: "Fruit", description: "Soft and sweet" },
    { value: "carrot", label: "Carrot", group: "Vegetables", description: "Good for the eyes" },
    { value: "leek", label: "Leek", group: "Vegetables", description: "Good in soup" },
  ];
}
