import { Component } from "@angular/core";
import { NEXA_MENU } from "@nexa-ui/angular";

@Component({
  selector: "demo-menu-context",
  imports: [NEXA_MENU],
  template: `
    <div
      [nexaContextMenuTrigger]="canvas"
      tabindex="0"
      style="padding: 3rem; border: 2px dashed var(--nexa-color-border); border-radius: 8px"
    >
      Right-click here, or press long
    </div>
    <nexa-menu #canvas ariaLabel="Canvas">
      <button nexaMenuItem>Paste</button>
      <button nexaMenuItem>Select all</button>
    </nexa-menu>
  `,
})
export default class Context {}
