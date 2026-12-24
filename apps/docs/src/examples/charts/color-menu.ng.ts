import { JsonPipe } from "@angular/common";
import { Component, signal } from "@angular/core";
import { NexaLineChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-charts-color-menu",
  imports: [JsonPipe, NexaLineChart],
  template: `
    <nexa-line-chart
      label="Money per month"
      [data]="rows"
      x="month"
      [series]="series"
      colorMenu
      [(pickedColors)]="colors"
    />
    <p>To save: {{ colors() | json }}</p>
  `,
})
export default class ColorMenu {
  readonly colors = signal({});
  readonly rows = [
    { month: "Jan", revenue: 42, costs: 29 },
    { month: "Feb", revenue: 38, costs: 31 },
    { month: "Mar", revenue: 51, costs: 27 },
    { month: "Apr", revenue: 57, costs: 33 },
  ];
  readonly series = [
    { key: "revenue", label: "Revenue" },
    { key: "costs", label: "Costs" },
  ];
}
