import { Component } from "@angular/core";
import { NexaSkeleton } from "@nexa-ui/angular";

@Component({
  selector: "demo-skeleton-text",
  imports: [NexaSkeleton],
  template: `<div class="demo-field"><nexa-skeleton [lines]="4" /></div>`,
})
export default class Text {}
