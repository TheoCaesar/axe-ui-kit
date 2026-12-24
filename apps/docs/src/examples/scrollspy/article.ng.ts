import { Component } from "@angular/core";
import { NexaScrollspy } from "@nexa-ui/angular";

@Component({
  selector: "demo-scrollspy-article",
  imports: [NexaScrollspy],
  template: `
    <div style="display: flex; gap: 2rem">
      <div
        #box
        tabindex="0"
        role="region"
        aria-label="The trip"
        style="position: relative; flex: 1; height: 16rem; overflow: auto"
      >
        @for (item of items; track item.value) {
          <section style="min-height: 12rem">
            <h4 [id]="item.value">{{ item.label }}</h4>
            <p>Scroll, or press a link.</p>
          </section>
        }
      </div>
      <nexa-scrollspy
        [items]="items"
        [container]="box"
        heading="The trip"
        variant="pill"
        style="width: 12rem"
      />
    </div>
  `,
})
export default class Article {
  readonly items = [
    { value: "trip-pack", label: "Pack your bag" },
    { value: "trip-train", label: "Take the train" },
    { value: "trip-tickets", label: "Tickets", level: 2 },
    { value: "trip-walk", label: "Walk to the hut" },
  ];
}
