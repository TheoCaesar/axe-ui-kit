import { Component } from "@angular/core";
import { NexaCandlestickChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-candlestick-chart",
  imports: [NexaCandlestickChart],
  template: `<nexa-candlestick-chart
    label="Share price"
    [data]="prices"
    [showVolume]="args().showVolume"
    [grid]="args().grid"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayCandlestickChart extends Play {
  readonly prices = [
    { x: "2026-12-07", open: 84.1, high: 86.2, low: 83.5, close: 85.8, volume: 1820 },
    { x: "2026-12-08", open: 85.8, high: 87.9, low: 85.1, close: 87.2, volume: 2110 },
    { x: "2026-12-09", open: 87.2, high: 87.6, low: 84.4, close: 84.9, volume: 2640 },
    { x: "2026-12-10", open: 84.9, high: 86.0, low: 83.8, close: 85.7, volume: 1490 },
    { x: "2026-12-11", open: 85.7, high: 89.3, low: 85.5, close: 88.8, volume: 3020 },
    { x: "2026-12-14", open: 88.8, high: 90.4, low: 87.9, close: 90.1, volume: 2580 },
    { x: "2026-12-15", open: 90.1, high: 90.6, low: 88.2, close: 88.5, volume: 1960 },
    { x: "2026-12-16", open: 88.5, high: 89.7, low: 86.9, close: 87.3, volume: 2230 },
  ];
}
