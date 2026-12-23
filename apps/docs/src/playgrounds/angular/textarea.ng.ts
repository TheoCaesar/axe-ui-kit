import { Component } from "@angular/core";
import { NexaTextarea } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-textarea",
  imports: [NexaTextarea],
  template: `
    <div class="demo-field">
      <nexa-textarea
        fullWidth
        [label]="args().label"
        [placeholder]="args().placeholder"
        [rows]="args().rows"
        [variant]="args().variant"
        [size]="args().size"
        [resize]="args().resize"
        [autoResize]="args().autoResize"
        [invalid]="args().invalid"
        [disabled]="args().disabled"
      />
    </div>
  `,
})
export default class PlayTextarea extends Play {}
