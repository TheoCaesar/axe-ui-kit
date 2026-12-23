import { Component } from "@angular/core";
import { NexaDivider } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-divider",
  imports: [NexaDivider],
  template: `
    Above
    <nexa-divider
      [label]="args().label"
      [variant]="args().variant"
      [size]="args().size"
      [labelPosition]="args().labelPosition"
      [spacing]="args().spacing"
      [inset]="args().inset"
    />
    Below
  `,
})
export default class PlayDivider extends Play {}
