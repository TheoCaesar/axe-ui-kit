import { Component } from "@angular/core";
import { NexaApprovalTrail } from "@nexa-ui/angular";
import { TRAIL } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-approval-trail",
  imports: [NexaApprovalTrail],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-approval-trail
      [entries]="entries"
      locale="en"
      [variant]="args().variant"
      [bordered]="args().bordered"
      [showAvatars]="args().showAvatars"
    />
  </div>`,
})
export default class PlayApprovalTrail extends Play {
  readonly entries = TRAIL;
}
