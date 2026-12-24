import { Component } from "@angular/core";
import { NEXA_COUNTDOWN } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-countdown",
  imports: [NEXA_COUNTDOWN],
  template: `<nexa-countdown
    [to]="launch"
    [variant]="args().variant"
    [size]="args().size"
    [locale]="args().locale"
    [bordered]="args().bordered"
  />`,
})
export default class PlayCountdown extends Play {
  readonly launch = Date.now() + 12.4 * 24 * 60 * 60_000;
}
