import { Component } from "@angular/core";
import { NEXA_MEGA_MENU, NEXA_NAVBAR } from "@nexa-ui/angular";

@Component({
  selector: "demo-mega-menu-hover",
  imports: [...NEXA_MEGA_MENU, ...NEXA_NAVBAR],
  template: `
    <header nexaNavbar bordered>
      <span nexaNavbarBrand>Acme</span>
      <nav nexaNavbarNav aria-label="Main">
        <li nexaMegaMenu label="Products" openOn="hover" width="auto" columns="2">
          <div nexaMegaMenuGroups>
            <nexa-mega-menu-group heading="Build">
              <li>
                <a nexaMegaMenuLink href="#kit" active description="Buttons, forms and tables">UI kit</a>
              </li>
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
export default class MegaMenuHoverDemo {}
