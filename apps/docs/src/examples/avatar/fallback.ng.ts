import { Component } from "@angular/core";
import { NexaAvatar } from "@nexa-ui/angular";

@Component({
  selector: "demo-avatar-fallback",
  imports: [NexaAvatar],
  template: `
    <div class="demo-row">
      <nexa-avatar name="Grace Hopper" src="data:image/png;base64,broken" size="lg" />
      <nexa-avatar size="lg" />
      <nexa-avatar name="Alan Turing" size="lg" status="online" />
    </div>
  `,
})
export default class Fallback {}
