import { Component } from "@angular/core";
import { NexaReadingProgress } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-reading-progress",
  imports: [NexaReadingProgress],
  template: `
    <div style="width: 20rem">
      <nexa-reading-progress
        [container]="box"
        position="static"
        [color]="args().color"
        [size]="args().size"
      />
      <div #box tabindex="0" role="region" aria-label="An article" style="height: 12rem; overflow: auto">
        @for (row of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; track row) {
          <p>Scroll down, and the line fills.</p>
        }
      </div>
    </div>
  `,
})
export default class PlayReadingProgress extends Play {}
