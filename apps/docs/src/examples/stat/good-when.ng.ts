import { Component } from "@angular/core";
import { NEXA_STAT } from "@nexa-ui/angular";

@Component({
  selector: "demo-stat-good-when",
  imports: [NEXA_STAT],
  template: `
    <nexa-stat
      label="Response time"
      [value]="184"
      unit="ms"
      [change]="-8"
      goodWhen="down"
      changeVariant="badge"
      helpText="since yesterday"
    />
  `,
})
export default class GoodWhen {}
