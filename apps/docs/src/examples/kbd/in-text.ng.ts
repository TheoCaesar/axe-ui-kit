import { Component } from "@angular/core";
import { NexaKbd } from "@nexa-ui/angular";

@Component({
  selector: "demo-kbd-in-text",
  imports: [NexaKbd],
  template: `<p>Press <nexa-kbd keys="mod+k" /> to search, and <nexa-kbd>Esc</nexa-kbd> to close.</p>`,
})
export default class InText {}
