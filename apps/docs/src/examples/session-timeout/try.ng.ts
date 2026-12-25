import { Component, signal } from "@angular/core";
import { NexaButton, NexaSessionTimeout } from "@nexa-ui/angular";

@Component({
  selector: "demo-session-timeout-try",
  imports: [NexaButton, NexaSessionTimeout],
  template: `
    <div class="demo-row">
      <button nexaButton [disabled]="signedIn()" (click)="signedIn.set(true)">
        {{ signedIn() ? "Don't move for five seconds" : "Sign in" }}
      </button>
      <nexa-session-timeout
        timeout="25"
        warning="20"
        [disabled]="!signedIn()"
        (timedOut)="signedIn.set(false)"
      />
    </div>
  `,
})
export default class Try {
  readonly signedIn = signal(false);
}
