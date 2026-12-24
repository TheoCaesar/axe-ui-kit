import { Component } from "@angular/core";
import { NexaAreaChart } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-area-chart",
  imports: [NexaAreaChart],
  template: `<nexa-area-chart
    label="Visitors per day"
    [data]="rows"
    x="day"
    [series]="series"
    [stack]="args().stack"
    [curve]="args().curve"
    [dots]="args().dots"
    [patterns]="args().patterns"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colors]="args().colors"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayAreaChart extends Play {
  readonly rows = [
    { day: "Mon", search: 420, social: 210, email: 90 },
    { day: "Tue", search: 480, social: 190, email: 240 },
    { day: "Wed", search: 510, social: 260, email: 120 },
    { day: "Thu", search: 470, social: 310, email: 80 },
    { day: "Fri", search: 390, social: 350, email: 70 },
  ];
  readonly series = [
    { key: "search", label: "Search" },
    { key: "social", label: "Social media" },
    { key: "email", label: "Email" },
  ];
}
