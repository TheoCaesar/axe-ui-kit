import { Component } from "@angular/core";
import { NexaSkipLink } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-skip-link",
  imports: [NexaSkipLink],
  template: `
    <div>
      <a nexaSkipLink href="#examples">{{ args().text }}</a>
      <p>Click here and press Shift+Tab: the link shows up at the top of the window.</p>
    </div>
  `,
})
export default class PlaySkipLink extends Play {}
