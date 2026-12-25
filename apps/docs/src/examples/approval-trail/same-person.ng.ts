import { Component } from "@angular/core";
import { NexaApprovalTrail } from "@nexa-ui/angular";
import type { TrailEntry } from "@nexa-ui/core";
import { TRAIL } from "../finance-data";

@Component({
  selector: "demo-approval-trail-same-person",
  imports: [NexaApprovalTrail],
  template: ` <nexa-approval-trail locale="en" [entries]="entries" [samePersonText]="warn" /> `,
})
export default class SamePerson {
  readonly entries: TrailEntry[] = [
    TRAIL[0]!,
    { id: "2", action: "approved", person: "Ada Lovelace", date: "2026-12-22T09:31" },
  ];
  readonly warn = (name: string) => `${name} made this payment and approved it too.`;
}
