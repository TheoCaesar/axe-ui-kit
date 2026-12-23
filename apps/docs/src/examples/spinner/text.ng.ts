import { Component } from "@angular/core";
import { NexaSpinner } from "@nexa-ui/angular";

@Component({
  selector: "demo-spinner-text",
  imports: [NexaSpinner],
  template: `
    <div class="demo-row" role="status">
      <nexa-spinner size="sm" color="current" [label]="null" />
      Looking for flights…
    </div>
  `,
})
export default class Text {}
