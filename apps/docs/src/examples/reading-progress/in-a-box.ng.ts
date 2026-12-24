import { Component } from "@angular/core";
import { NexaReadingProgress } from "@nexa-ui/angular";

@Component({
  selector: "demo-reading-progress-in-a-box",
  imports: [NexaReadingProgress],
  template: `
    <nexa-reading-progress [container]="box" position="static" color="accent" size="lg" label="Terms" />
    <div #box tabindex="0" role="region" aria-label="Terms" style="height: 10rem; overflow: auto">
      @for (rule of rules; track rule) {
        <p>{{ rule }}. You read this before you say yes.</p>
      }
    </div>
  `,
})
export default class InABox {
  readonly rules = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
}
