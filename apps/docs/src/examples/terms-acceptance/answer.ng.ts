import { Component, signal } from "@angular/core";
import { NexaAlert, NexaTermsAcceptance } from "@nexa-ui/angular";

@Component({
  selector: "demo-terms-acceptance-answer",
  imports: [NexaAlert, NexaTermsAcceptance],
  template: `
    <div class="demo-stack">
      <nexa-terms-acceptance
        maxHeight="160"
        declinable
        (accepted)="answer.set('You accepted the terms.')"
        (declined)="answer.set('You declined the terms.')"
      >
        @for (title of titles; track title) {
          <p>
            <strong>{{ title }}.</strong> This is an example, not a real agreement. It is only here so that
            there is something to scroll through. Your own text goes here, with headings, lists and links.
          </p>
        }
      </nexa-terms-acceptance>
      @if (answer()) {
        <nexa-alert>{{ answer() }}</nexa-alert>
      }
    </div>
  `,
})
export default class Answer {
  readonly titles = ["Your account", "Costs", "Your data", "Changes", "Ending it"];
  readonly answer = signal("");
}
