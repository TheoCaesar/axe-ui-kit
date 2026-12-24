import { Component } from "@angular/core";
import { NexaSkipLink } from "@nexa-ui/angular";

@Component({
  selector: "demo-skip-link-page",
  imports: [NexaSkipLink],
  template: `
    <a nexaSkipLink href="#skip-demo-main"></a>
    <nav aria-label="Example" class="demo-row">
      <a href="#examples">Home</a> <a href="#examples">Prices</a> <a href="#examples">Help</a>
    </nav>
    <div id="skip-demo-main">
      <p>The content of the page.</p>
    </div>
  `,
})
export default class Page {}
