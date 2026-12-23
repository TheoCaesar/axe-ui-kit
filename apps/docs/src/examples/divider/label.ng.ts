import { Component } from "@angular/core";
import { NexaButton, NexaDivider } from "@nexa-ui/angular";

@Component({
  selector: "demo-divider-label",
  imports: [NexaButton, NexaDivider],
  template: `
    <div class="demo-field">
      <button nexaButton fullWidth>Sign in with a passkey</button>
      <nexa-divider label="or" />
      <button nexaButton fullWidth variant="secondary">Use your password</button>
    </div>
  `,
})
export default class Label {}
