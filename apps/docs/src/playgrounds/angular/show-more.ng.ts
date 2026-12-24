import { Component } from "@angular/core";
import { NexaTruncatedText } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-show-more",
  imports: [NexaTruncatedText],
  template: `
    <nexa-truncated-text style="width: 20rem" [lines]="args().lines"
      >The harbour was quiet that morning. The boats that had left before the sun were small dots, and the
      ones that stayed moved up and down as if they were breathing. Somebody had painted the door of the old
      store blue again. It had been green for years, and before that nobody knew.</nexa-truncated-text
    >
  `,
})
export default class PlayShowMore extends Play {}
