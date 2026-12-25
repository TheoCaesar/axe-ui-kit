import { Component } from "@angular/core";
import { NexaRateTicker } from "@nexa-ui/angular";
import { TICKER } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-rate-ticker",
  imports: [NexaRateTicker],
  template: `<nexa-rate-ticker
    [items]="items"
    locale="en"
    [layout]="args().layout"
    [duration]="args().duration"
    [variant]="args().variant"
    [bordered]="args().bordered"
  />`,
})
export default class PlayRateTicker extends Play {
  readonly items = TICKER;
}
