import { Component } from "@angular/core";
import { NexaLink } from "@nexa-ui/angular";

@Component({
  selector: "demo-link-in-text",
  imports: [NexaLink],
  template: `
    <p>
      You can change your plan at any time. <a nexaLink href="#examples">See our prices</a> or read
      <a nexaLink href="https://example.com" external>how billing works</a>.
    </p>
  `,
})
export default class InText {}
