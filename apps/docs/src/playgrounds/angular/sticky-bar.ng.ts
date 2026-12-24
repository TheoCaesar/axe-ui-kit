import { Component } from "@angular/core";
import { NexaButton, NexaStickyBar } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-sticky-bar",
  imports: [NexaButton, NexaStickyBar],
  template: `
    <div tabindex="0" role="region" aria-label="A long page" style="height: 14rem; overflow: auto">
      @for (row of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; track row) {
        <p>Scroll down, and the bar stays.</p>
      }
      <nexa-sticky-bar [align]="args().align" [floating]="args().floating" [bordered]="args().bordered">
        <span>Not saved yet</span>
        <button nexaButton size="sm">Save</button>
      </nexa-sticky-bar>
    </div>
  `,
})
export default class PlayStickyBar extends Play {}
