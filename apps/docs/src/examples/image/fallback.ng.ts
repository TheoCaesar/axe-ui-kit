import { Component } from "@angular/core";
import { NEXA_IMAGE } from "@nexa-ui/angular";

@Component({
  selector: "demo-image-fallback",
  imports: [NEXA_IMAGE],
  template: `<nexa-image src="data:image/png,broken" alt="Our team" ratio="16/9" style="width: 18rem" />`,
})
export default class Fallback {}
