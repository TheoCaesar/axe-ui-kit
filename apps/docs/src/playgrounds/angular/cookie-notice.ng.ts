import { Component } from "@angular/core";
import { NexaCookieNotice } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-cookie-notice",
  imports: [NexaCookieNotice],
  template: `
    <nexa-cookie-notice
      [open]="true"
      [storageKey]="null"
      [placement]="args().placement"
      [bordered]="args().bordered"
    />
  `,
})
export default class PlayCookieNotice extends Play {}
