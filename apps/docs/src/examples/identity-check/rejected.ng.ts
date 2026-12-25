import { Component, signal } from "@angular/core";
import { NexaIdentityCheck } from "@nexa-ui/angular";
import type { IdentityStatus } from "@nexa-ui/core";
import { wait } from "../finance-data";

@Component({
  selector: "demo-identity-check-rejected",
  imports: [NexaIdentityCheck],
  template: `
    <nexa-identity-check
      reason="The photo is too dark. Take it again near a window."
      [status]="status()"
      [send]="send"
      (retried)="status.set('open')"
    />
  `,
})
export default class Rejected {
  readonly status = signal<IdentityStatus>("rejected");
  readonly send = async () => {
    await wait();
    this.status.set("approved");
  };
}
