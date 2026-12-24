import { Component } from "@angular/core";
import { NexaAvatar } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-avatar",
  imports: [NexaAvatar],
  template: `
    <nexa-avatar
      [name]="args().name"
      [size]="args().size"
      [shape]="args().shape"
      [color]="args().color"
      [status]="args().status ?? null"
      [bordered]="args().bordered"
    />
  `,
})
export default class PlayAvatar extends Play {}
