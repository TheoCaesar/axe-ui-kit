import { Component } from "@angular/core";
import { NEXA_LAYOUT } from "@nexa-ui/angular";

@Component({
  selector: "demo-layout-ratio",
  imports: [...NEXA_LAYOUT],
  template: `
    <div nexaAspectRatio="16/9">
      <div
        style="background: linear-gradient(120deg, var(--nexa-color-primary), var(--nexa-color-accent))"
      ></div>
    </div>
  `,
})
export default class LayoutRatioDemo {}
