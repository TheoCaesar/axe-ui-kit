import { Component } from "@angular/core";
import { NexaFeedbackPrompt } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-feedback-prompt",
  imports: [NexaFeedbackPrompt],
  template: `
    @for (key of [args().scale + args().comment]; track key) {
      <nexa-feedback-prompt
        [scale]="args().scale"
        [variant]="args().variant"
        [comment]="args().comment"
        [bordered]="args().bordered"
      />
    }
  `,
})
export default class PlayFeedbackPrompt extends Play {}
