import { Component } from "@angular/core";
import { NexaCopyButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-copy-button",
  imports: [NexaCopyButton],
  template: `
    <button
      nexaCopyButton
      [copyValue]="args().value"
      [variant]="args().variant"
      [size]="args().size"
      [iconOnly]="args().iconOnly"
      [timeout]="args().timeout"
    ></button>
  `,
})
export default class PlayCopyButton extends Play {}
