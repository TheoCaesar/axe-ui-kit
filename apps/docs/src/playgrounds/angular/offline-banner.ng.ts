import { Component } from "@angular/core";
import { NexaOfflineBanner } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-offline-banner",
  imports: [NexaOfflineBanner],
  template: `
    <nexa-offline-banner placement="static" [online]="args().online" [restoredTime]="args().restoredTime" />
  `,
})
export default class PlayOfflineBanner extends Play {}
