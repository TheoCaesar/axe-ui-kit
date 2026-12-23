import { Component } from "@angular/core";
import { NEXA_MENU, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-menu-submenus",
  imports: [NEXA_MENU, NexaButton],
  template: `
    <button nexaButton variant="secondary" [nexaMenuTrigger]="file">File</button>
    <nexa-menu #file>
      <button nexaMenuItem>New</button>
      <button nexaMenuItem [nexaMenuTrigger]="recent">Open recent</button>
      <button nexaMenuItem>Print</button>
    </nexa-menu>
    <nexa-menu #recent>
      <button nexaMenuItem>report.pdf</button>
      <button nexaMenuItem>budget.xlsx</button>
    </nexa-menu>
  `,
})
export default class Submenus {}
