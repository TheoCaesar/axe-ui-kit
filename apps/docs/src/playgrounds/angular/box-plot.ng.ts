import { Component } from "@angular/core";
import { NexaBoxPlot } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-box-plot",
  imports: [NexaBoxPlot],
  template: `<nexa-box-plot
    label="Response times in ms"
    [data]="times"
    [color]="args().color"
    [showOutliers]="args().showOutliers"
    [grid]="args().grid"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayBoxPlot extends Play {
  readonly times = [
    { label: "Search", values: [82, 95, 104, 110, 118, 121, 127, 133, 146, 158, 240] },
    { label: "Checkout", values: [150, 168, 181, 196, 204, 215, 226, 239, 262, 290] },
    { label: "Login", values: [61, 72, 78, 84, 88, 91, 95, 102, 109, 118, 171] },
  ];
}
