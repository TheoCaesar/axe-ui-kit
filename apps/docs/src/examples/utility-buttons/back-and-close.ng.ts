import { Component } from "@angular/core";
import { NEXA_UTILITY_BUTTONS } from "@nexa-ui/angular";

@Component({
  selector: "demo-utility-buttons-back-and-close",
  imports: [NEXA_UTILITY_BUTTONS],
  template: `
    <div class="demo-row">
      <a nexaBackButton href="#examples">All orders</a>
      <a nexaBackButton href="#examples" iconOnly></a>
      <button nexaCloseButton label="Close the panel"></button>
    </div>
  `,
})
export default class BackAndClose {}
