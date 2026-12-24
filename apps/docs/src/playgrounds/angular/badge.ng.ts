import { Component } from "@angular/core";
import { NexaBadge } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-badge",
  imports: [NexaBadge],
  template: `
    <span
      nexaBadge
      [variant]="args().variant"
      [color]="args().color"
      [size]="args().size"
      [pill]="args().pill"
      [bordered]="args().bordered"
      >{{ args().label }}</span
    >
  `,
})
export default class PlayBadge extends Play {}
