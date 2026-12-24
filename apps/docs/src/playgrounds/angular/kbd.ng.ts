import { Component } from "@angular/core";
import { NexaKbd } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-kbd",
  imports: [NexaKbd],
  template: `
    <nexa-kbd
      [keys]="args().keys"
      [size]="args().size"
      [variant]="args().variant"
      [bordered]="args().bordered"
    />
  `,
})
export default class PlayKbd extends Play {}
