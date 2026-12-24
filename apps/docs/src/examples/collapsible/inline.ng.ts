import { Component } from "@angular/core";
import { NEXA_COLLAPSIBLE } from "@nexa-ui/angular";

@Component({
  selector: "demo-collapsible-inline",
  imports: [NEXA_COLLAPSIBLE],
  template: `
    <nexa-collapsible label="Show details" openLabel="Hide details" inline>
      Order 1042, paid with iDEAL on 3 May.
    </nexa-collapsible>
  `,
})
export default class Inline {}
