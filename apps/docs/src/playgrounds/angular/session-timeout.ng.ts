import { Component, signal } from "@angular/core";
import { NexaButton, NexaSessionTimeout } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-session-timeout",
  imports: [NexaButton, NexaSessionTimeout],
  template: `<button nexaButton [disabled]="signedIn()" (click)="signedIn.set(true)">
      {{ signedIn() ? "Don't move for five seconds" : "Sign in" }}
    </button>
    <nexa-session-timeout
      [timeout]="args().warning + 5"
      [warning]="args().warning"
      [disabled]="!signedIn()"
      (timedOut)="signedIn.set(false)"
    />`,
})
export default class PlaySessionTimeout extends Play {
  readonly signedIn = signal(false);
}
