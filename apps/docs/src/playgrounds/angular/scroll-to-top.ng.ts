import { Component } from "@angular/core";
import { NexaScrollToTop } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-scroll-to-top",
  imports: [NexaScrollToTop],
  template: `
    <div style="position: relative; width: 20rem">
      <div #box tabindex="0" role="region" aria-label="A long text" style="height: 14rem; overflow: auto">
        @for (row of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; track row) {
          <p>Scroll down, and the button shows up.</p>
        }
      </div>
      <button
        nexaScrollToTop
        [container]="box"
        [threshold]="args().threshold"
        [placement]="args().placement"
        [size]="args().size"
        [variant]="args().variant"
        [showProgress]="args().showProgress"
      ></button>
    </div>
  `,
})
export default class PlayScrollToTop extends Play {}
