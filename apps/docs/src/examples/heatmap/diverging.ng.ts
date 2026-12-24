import { Component } from "@angular/core";
import { NexaHeatmap } from "@nexa-ui/angular";

@Component({
  selector: "demo-heatmap-diverging",
  imports: [NexaHeatmap],
  template: `<nexa-heatmap
    label="Change in sales"
    [data]="cells"
    scale="diverging"
    showValues
    [height]="220"
  />`,
})
export default class Diverging {
  readonly cells = [
    { x: "Q1", y: "Shoes", value: 12 },
    { x: "Q2", y: "Shoes", value: -4 },
    { x: "Q3", y: "Shoes", value: 18 },
    { x: "Q1", y: "Coats", value: -15 },
    { x: "Q2", y: "Coats", value: -9 },
    { x: "Q3", y: "Coats", value: 6 },
    { x: "Q1", y: "Hats", value: 3 },
    { x: "Q2", y: "Hats", value: null },
    { x: "Q3", y: "Hats", value: 9 },
  ];
}
