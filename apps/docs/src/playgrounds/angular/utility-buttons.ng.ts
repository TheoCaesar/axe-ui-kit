import { Component } from "@angular/core";
import { NEXA_MENU, NEXA_UTILITY_BUTTONS } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-utility-buttons",
  imports: [NEXA_MENU, NEXA_UTILITY_BUTTONS],
  template: `
    <div class="demo-row">
      <button nexaBackButton [variant]="args().variant" [size]="args().size"></button>
      <button nexaCloseButton [variant]="args().variant" [size]="args().size"></button>
      <button
        nexaMoreButton
        [variant]="args().variant"
        [size]="args().size"
        [orientation]="args().orientation"
        [nexaMenuTrigger]="menu"
      ></button>
      <nexa-menu #menu>
        <button nexaMenuItem>Rename</button>
        <button nexaMenuItem>Duplicate</button>
      </nexa-menu>
    </div>
  `,
})
export default class PlayUtilityButtons extends Play {}
