import { Component } from "@angular/core";
import { NexaVisuallyHidden } from "@nexa-ui/angular";

@Component({
  selector: "demo-skip-link-hidden-text",
  imports: [NexaVisuallyHidden],
  template: `<p>Inbox: 3<span nexaVisuallyHidden> new messages</span></p>`,
})
export default class HiddenText {}
