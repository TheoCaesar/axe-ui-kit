import { Component, signal } from "@angular/core";
import { NEXA_TOUR, NexaButton, NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-tour-steps",
  imports: [NEXA_TOUR, NexaButton, NexaInput],
  template: `
    <div class="demo-field">
      <button nexaButton (click)="open.set(true)">Show me around</button>
      <div id="tour-find"><nexa-input label="Search" fullWidth /></div>
      <button nexaButton id="tour-add" variant="secondary">New project</button>
      <nexa-tour [(open)]="open">
        <ng-template nexaTourStep stepTitle="Welcome">In three steps you know your way around.</ng-template>
        <ng-template nexaTourStep target="#tour-find" stepTitle="Search">
          Find people, files and messages here.
        </ng-template>
        <ng-template nexaTourStep target="#tour-add" stepTitle="Start something">
          Your first project is one press away.
        </ng-template>
      </nexa-tour>
    </div>
  `,
})
export default class Steps {
  readonly open = signal(false);
}
