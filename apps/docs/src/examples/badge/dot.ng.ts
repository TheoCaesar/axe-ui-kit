import { Component } from "@angular/core";
import { NexaAvatar, NexaBadgeAnchor } from "@nexa-ui/angular";

@Component({
  selector: "demo-badge-dot",
  imports: [NexaAvatar, NexaBadgeAnchor],
  template: `
    <nexa-badge-anchor dot overlap="circular" color="success" placement="bottom-end" label="Online">
      <nexa-avatar name="Ada Lovelace" size="lg" />
    </nexa-badge-anchor>
  `,
})
export default class Dot {}
