import { Component } from "@angular/core";
import { NEXA_STATUS_INDICATOR } from "@nexa-ui/angular";

@Component({
  selector: "demo-status-indicator-services",
  imports: [NEXA_STATUS_INDICATOR],
  template: `
    <div class="demo-row">
      <nexa-status-indicator color="success" showIcon variant="subtle">Website</nexa-status-indicator>
      <nexa-status-indicator color="warning" showIcon variant="subtle">Search is slow</nexa-status-indicator>
      <nexa-status-indicator color="danger" pulse variant="subtle">Payments are down</nexa-status-indicator>
    </div>
  `,
})
export default class Services {}
