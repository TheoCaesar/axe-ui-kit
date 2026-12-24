import { Component } from "@angular/core";
import { NexaHeatmap } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-heatmap",
  imports: [NexaHeatmap],
  template: `<nexa-heatmap
    label="Busy hours"
    [data]="cells"
    [showValues]="args().showValues"
    [color]="args().color"
    [showLabel]="args().showLabel"
    [tableButton]="args().tableButton"
    [colorMenu]="args().colorMenu"
    [bordered]="args().bordered"
  />`,
})
export default class PlayHeatmap extends Play {
  readonly cells = ["Mon", "Tue", "Wed", "Thu", "Fri"].flatMap((day, d) =>
    ["9:00", "11:00", "13:00", "15:00", "17:00"].map((hour, h) => ({
      x: hour,
      y: day,
      value: 20 + ((d * 17 + h * 23) % 60) + h * 5,
    })),
  );
}
