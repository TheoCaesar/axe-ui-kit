import { Component } from "@angular/core";
import { NEXA_COLLAPSIBLE } from "@nexa-ui/angular";

@Component({
  selector: "demo-collapsible-text",
  imports: [NEXA_COLLAPSIBLE],
  template: `
    <div class="demo-field">
      <nexa-collapsible label="Show details" openLabel="Hide details">
        Order 1042, paid with iDEAL on 3 May.
      </nexa-collapsible>
    </div>
  `,
})
export default class Text {}
