import { Component } from "@angular/core";
import { NexaSkeleton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-skeleton",
  imports: [NexaSkeleton],
  template: `
    <nexa-skeleton
      [variant]="args().variant"
      [animation]="args().animation"
      [width]="args().width"
      [height]="args().height"
    />
  `,
})
export default class PlaySkeleton extends Play {}
