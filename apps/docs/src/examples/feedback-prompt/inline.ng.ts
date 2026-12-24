import { Component } from "@angular/core";
import { NexaFeedbackPrompt } from "@nexa-ui/angular";

@Component({
  selector: "demo-feedback-prompt-inline",
  imports: [NexaFeedbackPrompt],
  template: ` <nexa-feedback-prompt variant="inline" scale="faces" [comment]="false" [labels]="labels" /> `,
})
export default class Inline {
  readonly labels = { question: "How was this page?" };
}
