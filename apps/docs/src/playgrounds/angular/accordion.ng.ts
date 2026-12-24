import { Component } from "@angular/core";
import { NEXA_ACCORDION } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-accordion",
  imports: [NEXA_ACCORDION],
  template: `
    <nexa-accordion
      [value]="open"
      [variant]="args().variant"
      [size]="args().size"
      [chevronPosition]="args().chevronPosition"
      [multiple]="args().multiple"
      [bordered]="args().bordered"
      [collapsible]="args().collapsible"
      [disabled]="args().disabled"
    >
      <nexa-accordion-item value="shipping" heading="How long does shipping take?">
        Two to four working days.
      </nexa-accordion-item>
      <nexa-accordion-item value="returns" heading="Can I return an item?">
        Yes, within 30 days and free of charge.
      </nexa-accordion-item>
    </nexa-accordion>
  `,
})
export default class PlayAccordion extends Play {
  readonly open = ["shipping"];
}
