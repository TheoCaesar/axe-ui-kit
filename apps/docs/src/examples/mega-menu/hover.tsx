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

export default function MegaMenuHoverDemo() {
  return (
    <Navbar bordered>
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarNav aria-label="Main">
        <MegaMenu label="Products" openOn="hover" width="auto" columns={2}>
          <MegaMenuGroups>
            <MegaMenuGroup heading="Build">
              <MegaMenuLink href="#kit" description="Buttons, forms and tables" active>
                UI kit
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
  );
}
