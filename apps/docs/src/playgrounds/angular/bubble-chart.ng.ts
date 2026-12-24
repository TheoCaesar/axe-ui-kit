import { Component } from "@angular/core";
import { NexaBubbleChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-bubble-chart",
  imports: [NexaBubbleChart],
  template: `<nexa-bubble-chart
    label="Companies"
    [data]="companies"
    [groups]="groups"
    xTitle="Years old"
    yTitle="Growth in %"
    sizeTitle="Employees"
    [showLabels]="args().showLabels"
    [maxRadius]="args().maxRadius"
    [patterns]="args().patterns"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayBubbleChart extends Play {
  readonly companies = [
    { label: "Alder", x: 4, y: 12, size: 80, group: "software" },
    { label: "Birch", x: 9, y: 21, size: 320, group: "software" },
    { label: "Cedar", x: 14, y: 17, size: 610, group: "retail" },
    { label: "Dogwood", x: 18, y: 32, size: 240, group: "software" },
    { label: "Elm", x: 23, y: 9, size: 900, group: "retail" },
    { label: "Fir", x: 27, y: 26, size: 450, group: "retail" },
  ];
  readonly groups = [
    { key: "software", label: "Software" },
    { key: "retail", label: "Retail" },
  ];
}
