import { Component } from "@angular/core";
import { NexaSparkline } from "@nexa-ui/angular";

@Component({
  selector: "demo-sparkline-numbers",
  imports: [NexaSparkline],
  template: `
    <div class="demo-stack">
      <span>
        Savings <strong>€8,150</strong> <nexa-sparkline [data]="[70, 72, 71, 76, 81]" label="Savings" />
      </span>
      <span>
        Costs <strong>€1,840</strong>
        <nexa-sparkline [data]="[24, 22, 23, 20, 18]" label="Costs" goodWhen="down" dot />
      </span>
      <span>
        Per day <strong>€61</strong>
        <nexa-sparkline [data]="[4, 7, 2, 5, 9, 3, 6]" label="Per day" variant="bars" color="#7c3aed" />
      </span>
    </div>
  `,
})
export default class Numbers {}
