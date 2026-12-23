import { Component } from "@angular/core";
import { NexaCircularProgress } from "@nexa-ui/angular";

@Component({
  selector: "demo-progress-circular",
  imports: [NexaCircularProgress],
  template: `
    <div class="demo-row">
      <nexa-circular-progress size="sm" [value]="25" aria-label="Storage used" />
      <nexa-circular-progress size="md" [value]="50" aria-label="Storage used" />
      <nexa-circular-progress size="lg" [value]="72" showValue color="success" aria-label="Storage used" />
    </div>
  `,
})
export default class Circular {}
