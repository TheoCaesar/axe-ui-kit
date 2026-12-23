import { Component, signal } from "@angular/core";
import { NexaAvatar, NexaSkeleton, NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-skeleton-content",
  imports: [NexaAvatar, NexaSkeleton, NexaSwitch],
  template: `
    <div class="demo-stack">
      <nexa-switch [(checked)]="loading">Loading</nexa-switch>
      <div class="demo-row" [attr.aria-busy]="loading()">
        <nexa-skeleton variant="circular" [loading]="loading()"
          ><nexa-avatar name="Ada Lovelace"
        /></nexa-skeleton>
        <nexa-skeleton [loading]="loading()"><strong>Ada Lovelace</strong></nexa-skeleton>
      </div>
    </div>
  `,
})
export default class Content {
  readonly loading = signal(true);
}
