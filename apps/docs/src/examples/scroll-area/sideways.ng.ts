import { Component } from "@angular/core";
import { NexaChip, NexaScrollArea } from "@nexa-ui/angular";

@Component({
  selector: "demo-scroll-area-sideways",
  imports: [NexaChip, NexaScrollArea],
  template: `
    <nexa-scroll-area orientation="horizontal" hint="fade" label="Topics" style="max-width: 20rem">
      <div style="display: flex; gap: 0.5rem; width: max-content; padding-block: 0.5rem">
        @for (topic of topics; track topic) {
          <nexa-chip>{{ topic }}</nexa-chip>
        }
      </div>
    </nexa-scroll-area>
  `,
})
export default class Sideways {
  readonly topics = ["News", "Sport", "Weather", "Music", "Films", "Books", "Food", "Travel", "Science"];
}
