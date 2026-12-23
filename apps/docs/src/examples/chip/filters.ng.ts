import { Component, signal } from "@angular/core";
import { NEXA_CHIP } from "@nexa-ui/angular";

@Component({
  selector: "demo-chip-filters",
  imports: [NEXA_CHIP],
  template: `
    <div class="demo-stack">
      <nexa-chip-group aria-label="Size" selection="single" [allowEmpty]="false" [(value)]="size">
        <nexa-chip value="s">Small</nexa-chip>
        <nexa-chip value="m">Medium</nexa-chip>
        <nexa-chip value="l">Large</nexa-chip>
      </nexa-chip-group>
      <nexa-chip-group aria-label="Colour" selection="multiple" variant="outline" [(value)]="colors">
        <nexa-chip value="red">Red</nexa-chip>
        <nexa-chip value="green">Green</nexa-chip>
        <nexa-chip value="blue">Blue</nexa-chip>
      </nexa-chip-group>
      <span>Size {{ size()[0] }}, {{ colors().join(" or ") || "any colour" }}</span>
    </div>
  `,
})
export default class Filters {
  readonly size = signal<readonly string[]>(["m"]);
  readonly colors = signal<readonly string[]>(["blue"]);
}
