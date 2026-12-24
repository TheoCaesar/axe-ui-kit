import { Component } from "@angular/core";
import { NexaScrollArea } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-scroll-area",
  imports: [NexaScrollArea],
  template: `
    <nexa-scroll-area
      label="House rules"
      style="width: 20rem"
      [hint]="args().hint"
      [maxHeight]="args().maxHeight"
      [bordered]="args().bordered"
      [hideScrollbar]="args().hideScrollbar"
    >
      <div class="demo-stack" style="padding: 1rem">
        @for (rule of [1, 2, 3, 4, 5, 6]; track rule) {
          <span>{{ rule }}. Be kind, and leave the kitchen as you found it.</span>
        }
      </div>
    </nexa-scroll-area>
  `,
})
export default class PlayScrollArea extends Play {}
