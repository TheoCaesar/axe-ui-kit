import { MEGA_MENU_ALIGNS, MEGA_MENU_OPEN_ON, MEGA_MENU_WIDTHS } from "@nexa-ui/core";
import {
  MegaMenu,
  MegaMenuGroup,
  MegaMenuGroups,
  MegaMenuLink,
  Navbar,
  NavbarBrand,
  NavbarLink,
  NavbarNav,
} from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    width: oneOf(MEGA_MENU_WIDTHS, "full"),
    align: oneOf(MEGA_MENU_ALIGNS, "start"),
    openOn: oneOf(MEGA_MENU_OPEN_ON, "click"),
    columns: number(2, 1, 4),
    bordered: bool(),
  },
  always: ["columns"],
  render: (props) => (
    <Navbar bordered collapseBelow="never">
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarNav aria-label="Main">
        <MegaMenu label="Products" {...props}>
          <MegaMenuGroups>
            <MegaMenuGroup heading="Build">
              <MegaMenuLink href="#kit" description="Buttons, forms and tables">
                UI kit
              </MegaMenuLink>
              <MegaMenuLink href="#charts" description="Lines, bars and rings">
                Charts
              </MegaMenuLink>
            </MegaMenuGroup>
            <MegaMenuGroup heading="Learn">
              <MegaMenuLink href="#guides">Guides</MegaMenuLink>
              <MegaMenuLink href="#videos">Videos</MegaMenuLink>
            </MegaMenuGroup>
          </MegaMenuGroups>
        </MegaMenu>
        <NavbarLink href="#pricing">Pricing</NavbarLink>
      </NavbarNav>
    </Navbar>
  ),
  react: (a) => `<MegaMenu label="Products"${a}>
  <MegaMenuGroups>
    <MegaMenuGroup heading="Build">
      <MegaMenuLink href="#kit" description="Buttons, forms and tables">
        UI kit
      </MegaMenuLink>
    </MegaMenuGroup>
    <MegaMenuGroup heading="Learn">
      <MegaMenuLink href="#guides">Guides</MegaMenuLink>
    </MegaMenuGroup>
  </MegaMenuGroups>
</MegaMenu>`,
  angular: (a) => `<li nexaMegaMenu label="Products"${a}>
  <div nexaMegaMenuGroups>
    <nexa-mega-menu-group heading="Build">
      <li><a nexaMegaMenuLink href="#kit" description="Buttons, forms and tables">UI kit</a></li>
    </nexa-mega-menu-group>
    <nexa-mega-menu-group heading="Learn">
      <li><a nexaMegaMenuLink href="#guides">Guides</a></li>
    </nexa-mega-menu-group>
  </div>
</li>`,
} satisfies PlaygroundSpec;
