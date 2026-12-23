import { Component } from "@angular/core";
import { NexaSlider } from "@nexa-ui/angular";

@Component({
  selector: "demo-slider-marks",
  imports: [NexaSlider],
  template: `
    <div class="demo-field">
      <nexa-slider label="Size" [max]="3" [marks]="sizes" [value]="1" [formatValue]="toLabel" />
    </div>
  `,
})
export default class Marks {
  readonly sizes = [
    { value: 0, label: "S" },
    { value: 1, label: "M" },
    { value: 2, label: "L" },
    { value: 3, label: "XL" },
  ];
  readonly toLabel = (value: number) => this.sizes[value]!.label;
}
