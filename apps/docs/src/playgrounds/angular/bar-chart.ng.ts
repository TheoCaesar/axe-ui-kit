import { Component } from "@angular/core";
import { NexaBarChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-bar-chart",
  imports: [NexaBarChart],
  template: `<nexa-bar-chart
    label="Most used languages"
    [data]="rows"
    x="language"
    [series]="series"
    [showValues]="args().showValues"
    [patterns]="args().patterns"
    [grid]="args().grid"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayBarChart extends Play {
  readonly rows = [
    { language: "JavaScript and TypeScript", share: 38 },
    { language: "Python", share: 27 },
    { language: "Java", share: 15 },
    { language: "Go", share: 9 },
  ];
  readonly series = [{ key: "share", label: "Developers in %" }];
}
