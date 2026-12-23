import { Component } from "@angular/core";
import { NEXA_STAT } from "@nexa-ui/angular";

@Component({
  selector: "demo-stat-group",
  imports: [NEXA_STAT],
  template: `
    <nexa-stat-group variant="cards">
      <nexa-stat label="Visitors" [value]="48210" [change]="3.1" helpText="this week" />
      <nexa-stat label="Orders" [value]="1204" [change]="-1.4" helpText="this week" />
      <nexa-stat label="Revenue" [value]="12480" [format]="euro" [change]="12.5" helpText="this week" />
    </nexa-stat-group>
  `,
})
export default class Group {
  readonly euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
}
