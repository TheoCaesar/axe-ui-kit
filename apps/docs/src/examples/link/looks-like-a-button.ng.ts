import { Component } from "@angular/core";
import { NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-link-looks-like-a-button",
  imports: [NexaButton],
  template: `
    <div class="demo-row">
      <a nexaButton href="#examples">Get started</a>
      <a nexaButton href="#examples" variant="secondary">Read the docs</a>
    </div>
  `,
})
export default class LooksLikeAButton {}
