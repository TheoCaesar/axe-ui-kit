import { Component } from "@angular/core";
import { NexaDivider } from "@nexa-ui/angular";

@Component({
  selector: "demo-divider-vertical",
  imports: [NexaDivider],
  template: `
    <div class="demo-row">
      <span>12 photos</span>
      <nexa-divider orientation="vertical" />
      <span>3 videos</span>
      <nexa-divider orientation="vertical" />
      <span>48 MB</span>
    </div>
  `,
})
export default class Vertical {}
