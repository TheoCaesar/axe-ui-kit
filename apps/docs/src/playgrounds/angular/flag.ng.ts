import { Component } from "@angular/core";
import { NexaFlag } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-flag",
  imports: [NexaFlag],
  template: `<nexa-flag
    [country]="args().country"
    [size]="args().size"
    [shape]="args().shape"
    [bordered]="args().bordered"
  />`,
})
export default class PlayFlag extends Play {}
