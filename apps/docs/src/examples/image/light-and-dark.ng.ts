import { Component } from "@angular/core";
import { NEXA_IMAGE } from "@nexa-ui/angular";
import { hills, hillsAtNight } from "./pictures";

@Component({
  selector: "demo-image-light-and-dark",
  imports: [NEXA_IMAGE],
  template: `
    <nexa-image
      [src]="hills"
      [darkSrc]="hillsAtNight"
      alt="Hills"
      ratio="16/9"
      caption="The hills behind the village"
      style="width: 18rem"
    />
  `,
})
export default class LightAndDark {
  readonly hills = hills;
  readonly hillsAtNight = hillsAtNight;
}
