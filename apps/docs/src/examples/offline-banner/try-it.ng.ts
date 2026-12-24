import { Component, signal } from "@angular/core";
import { NexaOfflineBanner, NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-offline-banner-try-it",
  imports: [NexaOfflineBanner, NexaSwitch],
  template: `
    <div class="demo-stack">
      <nexa-switch [(checked)]="online">There is internet</nexa-switch>
      <nexa-offline-banner placement="static" [online]="online()" showRetry (retry)="online.set(true)" />
    </div>
  `,
})
export default class TryIt {
  readonly online = signal(false);
}
