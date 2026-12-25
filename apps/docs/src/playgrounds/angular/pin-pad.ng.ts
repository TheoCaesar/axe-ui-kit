import { Component } from "@angular/core";
import { NexaPinPad } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-pin-pad",
  imports: [NexaPinPad],
  template: `<nexa-pin-pad
    [length]="args().length"
    [shuffle]="args().shuffle"
    [size]="args().size"
    [error]="args().error"
    [disabled]="args().disabled"
    [loading]="args().loading"
  />`,
})
export default class PlayPinPad extends Play {}
