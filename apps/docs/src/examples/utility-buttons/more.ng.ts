import { Component } from "@angular/core";
import { NEXA_MENU, NEXA_UTILITY_BUTTONS } from "@nexa-ui/angular";

@Component({
  selector: "demo-utility-buttons-more",
  imports: [NEXA_MENU, NEXA_UTILITY_BUTTONS],
  template: `
    <div class="demo-row">
      Report.pdf
      <button nexaMoreButton label="More actions for Report.pdf" [nexaMenuTrigger]="menu"></button>
      <nexa-menu #menu>
        <button nexaMenuItem>Rename</button>
        <button nexaMenuItem>Download</button>
        <nexa-menu-separator />
        <button nexaMenuItem color="danger">Delete</button>
      </nexa-menu>
    </div>
  `,
})
export default class More {}
