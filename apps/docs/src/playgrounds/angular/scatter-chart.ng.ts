import { Component } from "@angular/core";
import { NexaScatterChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-scatter-chart",
  imports: [NexaScatterChart],
  template: `<nexa-scatter-chart
    label="Homes for sale"
    [data]="homes"
    [groups]="groups"
    xTitle="Size in m²"
    yTitle="Price in € 1,000"
    [trendLine]="args().trendLine"
    [patterns]="args().patterns"
    [grid]="args().grid"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayScatterChart extends Play {
  readonly homes = [
    { x: 48, y: 295, label: "Mill Street", group: "city" },
    { x: 61, y: 352, label: "Park Lane", group: "city" },
    { x: 74, y: 418, label: "Canal Road", group: "city" },
    { x: 92, y: 455, label: "Station Square", group: "city" },
    { x: 110, y: 540, label: "Tower View", group: "city" },
    { x: 70, y: 228, label: "Church Path", group: "village" },
    { x: 95, y: 290, label: "Mill Farm", group: "village" },
    { x: 118, y: 332, label: "Oak House", group: "village" },
    { x: 140, y: 415, label: "Meadow End", group: "village" },
  ];
  readonly groups = [
    { key: "city", label: "City" },
    { key: "village", label: "Village" },
  ];
}
