import { Component } from "@angular/core";
import { NexaRadarChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-radar-chart",
  imports: [NexaRadarChart],
  template: `<nexa-radar-chart
    label="Skills"
    [data]="rows"
    x="skill"
    [series]="series"
    [max]="100"
    [grid]="args().grid"
    [dots]="args().dots"
    [filled]="args().filled"
    [patterns]="args().patterns"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayRadarChart extends Play {
  readonly rows = [
    { skill: "Speed", team: 78, average: 62 },
    { skill: "Quality", team: 88, average: 70 },
    { skill: "Planning", team: 54, average: 66 },
    { skill: "Teamwork", team: 91, average: 74 },
    { skill: "Testing", team: 69, average: 58 },
  ];
  readonly series = [
    { key: "team", label: "Our team" },
    { key: "average", label: "Average" },
  ];
}
