import { Component } from "@angular/core";
import { NEXA_ERROR_PAGE, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-error-page",
  imports: [NEXA_ERROR_PAGE, NexaButton],
  template: `
    <nexa-error-page
      [headingLevel]="3"
      [code]="args().code"
      [size]="args().size"
      [errorTitle]="args().title || undefined"
      [hideCode]="args().hideCode"
    >
      <a nexaButton href="#examples">Go to the home page</a>
    </nexa-error-page>
  `,
})
export default class PlayErrorPage extends Play {}
