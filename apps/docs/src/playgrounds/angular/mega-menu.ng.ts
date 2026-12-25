import { Component } from "@angular/core";
import { NEXA_MEGA_MENU, NEXA_NAVBAR } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-mega-menu",
  imports: [...NEXA_MEGA_MENU, ...NEXA_NAVBAR],
  template: `
    <header nexaNavbar bordered collapseBelow="never">
      <span nexaNavbarBrand>Acme</span>
      <nav nexaNavbarNav aria-label="Main">
        <li
          nexaMegaMenu
          label="Products"
          [width]="args().width"
          [align]="args().align"
          [openOn]="args().openOn"
          [columns]="args().columns"
          [bordered]="args().bordered"
        >
          <div nexaMegaMenuGroups>
            <nexa-mega-menu-group heading="Build">
              <li><a nexaMegaMenuLink href="#kit" description="Buttons, forms and tables">UI kit</a></li>
              <li><a nexaMegaMenuLink href="#charts" description="Lines, bars and rings">Charts</a></li>
            </nexa-mega-menu-group>
            <nexa-mega-menu-group heading="Learn">
              <li><a nexaMegaMenuLink href="#guides">Guides</a></li>
              <li><a nexaMegaMenuLink href="#videos">Videos</a></li>
            </nexa-mega-menu-group>
          </div>
        </li>
        <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
      </nav>
    </header>
  `,
})
export default class PlayMegaMenu extends Play {}
