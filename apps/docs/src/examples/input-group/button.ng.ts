import { Component } from "@angular/core";
import { NEXA_INPUT_GROUP, NexaButton, NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-input-group-button",
  imports: [...NEXA_INPUT_GROUP, NexaButton, NexaInput],
  template: `
    <nexa-input-group
      label="Newsletter"
      [helperText]="sent ? 'Thank you!' : 'Once a month'"
      buttonVariant="primary"
    >
      <nexa-input type="email" placeholder="you@example.com" />
      <button nexaButton (click)="sent = true">Subscribe</button>
    </nexa-input-group>
  `,
})
export default class InputGroupButtonDemo {
  sent = false;
}
