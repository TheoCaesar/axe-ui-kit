import { Component, signal } from "@angular/core";
import { NEXA_TOUR, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-tour",
  imports: [NEXA_TOUR, NexaButton],
  template: `
    <button nexaButton id="tour-playground" (click)="open.set(true)">Start</button>
    <nexa-tour [(open)]="open">
      <ng-template
        nexaTourStep
        target="#tour-playground"
        [stepTitle]="args().title"
        [placement]="args().placement"
        >{{ args().content }}</ng-template
      >
      <ng-template nexaTourStep stepTitle="That was it">Have fun!</ng-template>
    </nexa-tour>
  `,
})
export default class PlayTour extends Play {
  readonly open = signal(false);
}
