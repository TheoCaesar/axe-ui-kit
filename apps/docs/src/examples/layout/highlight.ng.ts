import { Component, signal } from "@angular/core";
import { NEXA_LAYOUT, NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-layout-highlight",
  imports: [...NEXA_LAYOUT, NexaInput],
  template: `
    <div nexaStack>
      <nexa-input label="Search" [(value)]="query" />
      <p nexaText><nexa-highlight text="Café Central, the oldest cafe of the city" [query]="query()" /></p>
    </div>
  `,
})
export default class LayoutHighlightDemo {
  readonly query = signal("cafe");
}
