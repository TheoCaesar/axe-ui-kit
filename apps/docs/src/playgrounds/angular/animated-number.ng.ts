import { Component } from "@angular/core";
import { NexaAnimatedNumber } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-animated-number",
  imports: [NexaAnimatedNumber],
  template: `
    <nexa-animated-number
      style="font-size: 2.5rem"
      [value]="args().value"
      [duration]="args().duration"
      [prefix]="args().prefix"
      [suffix]="args().suffix"
      [locale]="args().locale"
    />
  `,
})
export default class PlayAnimatedNumber extends Play {}
