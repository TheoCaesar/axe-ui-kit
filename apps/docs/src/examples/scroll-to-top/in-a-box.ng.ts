import { Component } from "@angular/core";
import { NexaScrollToTop } from "@nexa-ui/angular";

@Component({
  selector: "demo-scroll-to-top-in-a-box",
  imports: [NexaScrollToTop],
  template: `
    <div style="position: relative">
      <div #box tabindex="0" role="region" aria-label="Lines" style="height: 12rem; overflow: auto">
        @for (line of lines; track line) {
          <p>{{ line }}</p>
        }
      </div>
      <button nexaScrollToTop [container]="box" [threshold]="60" variant="surface" showProgress></button>
    </div>
  `,
})
export default class InABox {
  readonly lines = Array.from({ length: 16 }, (_, i) => `Line ${i + 1}`);
}
