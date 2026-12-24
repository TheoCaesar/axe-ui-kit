import { Component } from "@angular/core";
import { NexaCircularProgress } from "@nexa-ui/angular";

@Component({
  selector: "demo-progress-half",
  imports: [NexaCircularProgress],
  template: `
    <div class="demo-row">
      <nexa-circular-progress shape="half" [value]="40" showValue aria-label="Storage used" />
      <nexa-circular-progress
        shape="half"
        size="lg"
        [value]="72"
        showValue
        color="success"
        aria-label="Goal of this month"
      />
    </div>
  `,
})
export default class Half {}
