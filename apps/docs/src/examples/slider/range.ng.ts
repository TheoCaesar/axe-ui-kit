import { Component, signal } from "@angular/core";
import { NexaSlider } from "@nexa-ui/angular";

@Component({
  selector: "demo-slider-range",
  imports: [NexaSlider],
  template: `
    <div class="demo-field">
      <nexa-slider
        label="Price"
        [(value)]="price"
        (valueCommit)="searched.set($any($event))"
        [formatValue]="euro"
        [minDistance]="10"
        showValue
      />
      <span>Searched from {{ searched().map(euro).join(" to ") }}</span>
    </div>
  `,
})
export default class Range {
  readonly price = signal<number | number[]>([20, 65]);
  readonly searched = signal([20, 65]);
  readonly euro = (value: number) => `€${value}`;
}
