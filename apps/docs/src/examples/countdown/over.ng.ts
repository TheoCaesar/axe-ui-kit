import { Component, signal } from "@angular/core";
import { NEXA_COUNTDOWN, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-countdown-over",
  imports: [NEXA_COUNTDOWN, NexaButton],
  template: `
    <div class="demo-row">
      <nexa-countdown [to]="end()" [units]="['minute', 'second']" locale="en">
        <strong nexaCountdownCompleted>We are live!</strong>
      </nexa-countdown>
      <button nexaButton variant="secondary" (click)="start()">Ten seconds</button>
    </div>
  `,
})
export default class Over {
  readonly end = signal(0);

  start(): void {
    this.end.set(Date.now() + 10_000);
  }
}
