import { Component } from "@angular/core";
import { NexaColorPicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-color-picker-swatches",
  imports: [NexaColorPicker],
  template: `
    <div class="demo-field">
      <nexa-color-picker label="With suggestions" [swatches]="swatches" value="#16a34a" />
      <nexa-color-picker label="Only these" [swatches]="swatches" swatchesOnly value="#4f46e5" />
    </div>
  `,
})
export default class ColorPickerSwatchesDemo {
  readonly swatches = [
    { color: "#4f46e5", label: "Indigo" },
    { color: "#0284c7", label: "Blue" },
    { color: "#16a34a", label: "Green" },
    { color: "#f59e0b", label: "Amber" },
    { color: "#dc2626", label: "Red" },
  ];
}
