import { Component, signal } from "@angular/core";
import { NexaRadio, NexaRadioGroup } from "@nexa-ui/angular";

@Component({
  selector: "demo-radio-descriptions",
  imports: [NexaRadio, NexaRadioGroup],
  template: `
    <nexa-radio-group label="Plan" [(value)]="plan" helperText="You can change this later.">
      <nexa-radio value="free" description="For trying things out">Free</nexa-radio>
      <nexa-radio value="team" description="For up to ten people">Team</nexa-radio>
      <nexa-radio value="company" description="Ask us first" disabled>Company</nexa-radio>
    </nexa-radio-group>
  `,
})
export default class Descriptions {
  readonly plan = signal<string | null>("free");
}
