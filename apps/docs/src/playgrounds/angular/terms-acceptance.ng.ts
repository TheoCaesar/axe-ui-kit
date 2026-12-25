import { Component } from "@angular/core";
import { NexaTermsAcceptance } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-terms-acceptance",
  imports: [NexaTermsAcceptance],
  template: `<nexa-terms-acceptance
    [variant]="args().variant"
    [bordered]="args().bordered"
    [version]="args().version"
    [skipReading]="args().skipReading"
    [hideCheckbox]="args().hideCheckbox"
    [loading]="args().loading"
  >
    @for (title of titles; track title) {
      <p>
        <strong>{{ title }}.</strong> This is an example, not a real agreement. It is only here so that there
        is something to scroll through. Your own text goes here, with headings, lists and links.
      </p>
    }
  </nexa-terms-acceptance>`,
})
export default class PlayTermsAcceptance extends Play {
  readonly titles = ["Your account", "Costs", "Your data", "Changes", "Ending it"];
}
