import { Component } from "@angular/core";
import { NEXA_MEGA_MENU, NEXA_NAVBAR, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-mega-menu-aside",
  imports: [...NEXA_MEGA_MENU, ...NEXA_NAVBAR, NexaButton],
  template: `
    <header nexaNavbar bordered>
      <span nexaNavbarBrand>Acme</span>
      <nav nexaNavbarNav aria-label="Main">
        <li nexaMegaMenu label="Products" columns="2">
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
          <div nexaMegaMenuAside>
            <strong>What is new</strong>
            <p>Fifteen building blocks for apps.</p>
            <button nexaButton size="sm" variant="secondary">Read more</button>
          </div>
          <div nexaMegaMenuFooter>Not sure? Talk to us.</div>
        </li>
        <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
      </nav>
    </header>
  `,
})
export default class MegaMenuAsideDemo {}
