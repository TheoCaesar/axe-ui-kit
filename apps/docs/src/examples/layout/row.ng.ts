import { Component } from "@angular/core";
import { NEXA_LAYOUT, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-layout-row",
  imports: [...NEXA_LAYOUT, NexaButton],
  template: `
    <div nexaRow justify="between" stackBelow="sm">
      <div nexaStack gap="none">
        <p nexaText weight="semibold">Your plan ends in 3 days</p>
        <p nexaText textSize="sm" textColor="muted">Your work stays where it is.</p>
      </div>
      <button nexaButton>Go on</button>
    </div>
  `,
})
export default class LayoutRowDemo {}
